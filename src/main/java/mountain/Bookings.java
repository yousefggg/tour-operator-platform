package mountain;

import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.context.annotation.Profile;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Value;
import static mountain.Api.*;
import java.time.LocalDate;
import org.springframework.web.client.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.support.TransactionTemplate;

@RestController
@Profile("bookings")
@RequestMapping("/api/v1/bookings")
class Bookings {
    private final RestClient inventory=Identity.client("http://tours:8082/internal/holds");
    private final JdbcTemplate db;
    private final Identity identity;
    private final TransactionTemplate tx;
    @Value("${INTERNAL_SECRET}") String secret;

    Bookings(JdbcTemplate db,Identity identity,TransactionTemplate tx) {
        this.db=db;
        this.identity=identity;
        this.tx=tx;
    }

    record Request(UUID tour_id,String phone_number,int people_count,LocalDate booking_date,
                   String notes,String medical_info,String payment_method) {}

    @PostMapping
    Map<String,Object> create(@RequestHeader("Authorization") String auth,
        @RequestHeader(value="Idempotency-Key",required=false) UUID key,@RequestBody Request b) {
        Member m=identity.resolve(auth);
        if(b.tour_id==null || b.people_count<1 || b.people_count>1000 || b.booking_date==null ||
           b.booking_date.isBefore(LocalDate.now()) || b.payment_method==null ||
           !Set.of("card","cash","online").contains(b.payment_method)) throw error(400,"Проверьте параметры брони");
        UUID request=key==null?UUID.randomUUID():key;
        db.update("""
            insert into bookings(id,user_id,email,request_id,tour_id,phone_number,people_count,booking_date,notes,medical_info,payment_method)
            values(?,?,?,?,?,?,?,?,?,?,?) on conflict(user_id,request_id) do nothing
            """,UUID.randomUUID(),m.id(),m.email(),request,b.tour_id,required(b.phone_number,40),b.people_count,
            b.booking_date,b.notes,b.medical_info,b.payment_method);
        UUID id=db.queryForObject("select id from bookings where user_id=? and request_id=?",UUID.class,m.id(),request);
        process(id);
        var row=find(id,m);
        if("unavailable".equals(row.get("status"))) throw error(409,"Нет доступных мест");
        return row;
    }

    // Persist the intent before contacting inventory. A retry reuses the same hold ID.
    void process(UUID id) {
        tx.executeWithoutResult(status->{
            var b=db.queryForMap("select * from bookings where id=? for update",id);
            String state=(String)b.get("status");
            if(state.equals("processing")) {
                var h=new Hold((UUID)b.get("tour_id"),((java.sql.Date)b.get("booking_date")).toLocalDate(),(int)b.get("people_count"));
                try {
                    Quote q=inventory.put().uri("/{id}",id).header("X-Internal",secret).body(h).retrieve().body(Quote.class);
                    db.update("update bookings set tour_title=?,price=?,status='pending' where id=?",q.title(),q.price(),id);
                    Events.enqueue(db,(String)b.get("email"),"Заявка принята · "+q.title());
                } catch(HttpClientErrorException ex) {
                    if(!Set.of(404,409).contains(ex.getStatusCode().value())) throw ex;
                    db.update("update bookings set status='unavailable' where id=?",id);
                }
            } else if(state.equals("cancelling") || state.equals("rejecting")) {
                inventory.delete().uri("/{id}",id).header("X-Internal",secret).retrieve().toBodilessEntity();
                db.update("update bookings set status=? where id=?",state.equals("cancelling")?"cancelled":"rejected",id);
                Events.enqueue(db,(String)b.get("email"),"Бронь отменена · "+b.get("tour_title"));
            }
        });
    }

    @Scheduled(fixedDelay=15000)
    void reconcile() {
        for(UUID id:db.queryForList("select id from bookings where status in ('processing','cancelling','rejecting') limit 100",UUID.class))
            try {process(id);} catch(RestClientException ex) {break;}
    }

    static final String VIEW="""
        select id,tour_id,tour_title,price,total_price,status,phone_number,people_count,
        booking_date::text as booking_date,notes,medical_info,payment_method,created_at::text as created_at,email from bookings
        """;
    Map<String,Object> find(UUID id,Member m) {
        return db.queryForMap(VIEW+" where id=? and (user_id=? or ?)",id,m.id(),"admin".equals(m.role()));
    }
    @GetMapping("/{id}")
    Map<String,Object> one(@RequestHeader("Authorization") String auth,@PathVariable UUID id) {
        return find(id,identity.resolve(auth));
    }
    @GetMapping
    List<?> list(@RequestHeader("Authorization") String auth,@RequestParam(defaultValue="false") boolean all) {
        Member m=identity.resolve(auth);
        if(all) m.requireAdmin();
        return db.queryForList(VIEW+" where (user_id=? or ?) and status<>'unavailable' order by created_at desc",m.id(),all);
    }

    @PostMapping("/{id}/{action}")
    Map<String,Object> transition(@RequestHeader("Authorization") String auth,@PathVariable UUID id,@PathVariable String action) {
        Member m=identity.resolve(auth);
        if(!"cancel".equals(action)) m.requireAdmin();
        String next=switch(action) {
            case "approve" -> "approved";
            case "reject" -> "rejecting";
            case "cancel" -> "cancelling";
            default -> throw error(400,"Неизвестное действие");
        };
        tx.executeWithoutResult(txStatus->{
            var row=find(id,m);
            if(db.update("update bookings set status=? where id=? and (status='pending' or (status='approved' and ?))",
                next,id,action.equals("cancel"))==0) throw error(409,"Статус изменился");
            if(next.equals("approved")) Events.enqueue(db,(String)row.get("email"),"Бронь подтверждена · "+row.get("tour_title"));
        });
        process(id);
        return find(id,m);
    }
}
