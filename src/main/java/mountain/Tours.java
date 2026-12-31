package mountain;

import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.context.annotation.Profile;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Value;
import static mountain.Api.*;
import java.time.*;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.dao.DataAccessException;
import org.springframework.http.MediaType;
import tools.jackson.databind.ObjectMapper;

record Hold(UUID tour,LocalDate day,int people) {}
record Quote(String title,long price) {}

@RestController
@Profile("tours")
class Tours {
    private final JdbcTemplate db;
    private final Identity identity;
    private final StringRedisTemplate redis;
    private final ObjectMapper json;
    @Value("${INTERNAL_SECRET}") String secret;

    Tours(JdbcTemplate db,Identity identity,StringRedisTemplate redis,ObjectMapper json) {
        this.db=db;
        this.identity=identity;
        this.redis=redis;
        this.json=json;
    }
    record Tour(String title,String location,String country,String season,long price,String image_url,
                String description,String includes,Integer capacity) {}

    static final String PATH="/api/v1/tours";
    static final String CACHE="tours:catalog";
    @GetMapping(value=PATH,produces=MediaType.APPLICATION_JSON_VALUE)
    String list(@RequestParam(defaultValue="") String country,@RequestParam(defaultValue="") String season,
                @RequestParam(defaultValue="0") int page,@RequestParam(required=false) Integer size,
                @RequestParam(defaultValue="created") String sort) {
        boolean cache=country.isEmpty() && season.isEmpty() && size==null && page==0 && sort.equals("created");
        if(cache) try {
            String result=redis.opsForValue().get(CACHE);
            if(result!=null) return result;
        } catch(DataAccessException ignored) {}
        String order=switch(sort) {
            case "price" -> "price,created";
            case "-price" -> "price desc,created";
            default -> "created";
        };
        if(page<0 || (size!=null && (size<1 || size>200))) throw error(400,"Проверьте размер страницы");
        String result=json.writeValueAsString(db.queryForList("""
            select * from tours where active and (?='' or country=?) and (?='' or season=?)
            order by """+" "+order+" limit ? offset ?",country,country,season,season,size,(long)page*(size==null?0:size)));
        if(cache) try {redis.opsForValue().set(CACHE,result,Duration.ofSeconds(30));}
        catch(DataAccessException ignored) {}
        return result;
    }

    @GetMapping(PATH+"/{id}")
    Map<String,Object> one(@PathVariable UUID id) {
        return db.queryForMap("select * from tours where id=? and active",id);
    }

    void invalidate() {
        try {redis.delete(CACHE);} catch(DataAccessException ignored) {}
    }
    @PostMapping("/api/v1/admin/tours")
    Map<String,Object> create(@RequestHeader("Authorization") String auth,@RequestBody Tour t) {
        return save(auth,null,t);
    }
    @PutMapping(PATH+"/{id}")
    Map<String,Object> save(@RequestHeader("Authorization") String auth,@PathVariable UUID id,@RequestBody Tour t) {
        identity.resolve(auth).requireAdmin();
        if(t.price<1 || t.price>1000000000 || t.capacity!=null && (t.capacity<1 || t.capacity>1000))
            throw error(400,"Проверьте цену и вместимость");
        UUID key=id==null?UUID.randomUUID():id;
        String sql=id==null?
            "insert into tours(title,location,country,season,price,image_url,description,includes,capacity,id) values(?,?,?,?,?,?,?,?,coalesce(?,20),?)":
            "update tours set title=?,location=?,country=?,season=?,price=?,image_url=?,description=?,includes=?,capacity=coalesce(?,capacity) where id=? and active";
        if(db.update(sql,required(t.title,200),required(t.location,200),required(t.country,100),required(t.season,100),
            t.price,t.image_url,Objects.toString(t.description,""),Objects.toString(t.includes,""),t.capacity,key)==0)
            throw error(404,"Тур не найден");
        invalidate();
        return one(key);
    }
    @DeleteMapping(PATH+"/{id}")
    void archive(@RequestHeader("Authorization") String auth,@PathVariable UUID id) {
        identity.resolve(auth).requireAdmin();
        db.update("update tours set active=false where id=?",id);
        invalidate();
    }

    @Transactional @PutMapping("/internal/holds/{id}")
    Quote reserve(@RequestHeader("X-Internal") String token,@PathVariable UUID id,@RequestBody Hold h) {
        if(secret.isBlank() || !secret.equals(token)) throw error(403,"Доступ закрыт");
        var t=db.queryForMap("select * from tours where id=? for update",h.tour());
        var previous=db.query("select * from holds where id=? and not released",
            (r,i)->new Quote(r.getString("title"),r.getLong("price")),id);
        if(!previous.isEmpty()) return previous.getFirst();
        long used=db.queryForObject("select coalesce(sum(people),0) from holds where tour=? and day=? and not released",
            Long.class,h.tour(),h.day());
        if(!Boolean.TRUE.equals(t.get("active")) || h.people()<1 || h.day().isBefore(LocalDate.now()) ||
            used+h.people()>(Integer)t.get("capacity")) throw error(409,"Нет доступных мест");
        db.update("insert into holds(id,tour,day,people,title,price) values(?,?,?,?,?,?)",
            id,h.tour(),h.day(),h.people(),t.get("title"),t.get("price"));
        return new Quote((String)t.get("title"),(Long)t.get("price"));
    }
    @DeleteMapping("/internal/holds/{id}")
    void release(@RequestHeader("X-Internal") String token,@PathVariable UUID id) {
        if(secret.isBlank() || !secret.equals(token)) throw error(403,"Доступ закрыт");
        db.update("update holds set released=true where id=?",id);
    }
}
