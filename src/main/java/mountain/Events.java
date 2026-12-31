package mountain;

import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.context.annotation.Profile;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Value;
import static mountain.Api.*;
import org.springframework.stereotype.Component;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.mail.*;
import org.springframework.mail.javamail.JavaMailSender;
import tools.jackson.databind.ObjectMapper;
import java.util.concurrent.TimeUnit;

record Notice(UUID id,String email,String message) {}

@Component
@Profile({"users","bookings"})
class Events {
    private final JdbcTemplate db;
    private final KafkaTemplate<String,String> kafka;
    private final ObjectMapper json;
    Events(JdbcTemplate db,KafkaTemplate<String,String> kafka,ObjectMapper json) {
        this.db=db;
        this.kafka=kafka;
        this.json=json;
    }
    static void enqueue(JdbcTemplate db,String email,String message) {
        db.update("insert into outbox(id,email,message) values(?,?,?)",UUID.randomUUID(),email,message);
    }
    @Scheduled(fixedDelay=3000)
    void publish() throws Exception {
        var notices=db.query("select * from outbox order by created limit 50",
            (r,i)->new Notice(r.getObject(1,UUID.class),r.getString(2),r.getString(3)));
        for(Notice n:notices) {
            kafka.send("tour-notices",n.email(),json.writeValueAsString(n)).get(10,TimeUnit.SECONDS);
            db.update("delete from outbox where id=?",n.id());
        }
    }
}

@Component
@Profile("notifications")
class Delivery {
    private final JdbcTemplate db;
    private final JavaMailSender mail;
    private final ObjectMapper json;
    Delivery(JdbcTemplate db,JavaMailSender mail,ObjectMapper json) {
        this.db=db;
        this.mail=mail;
        this.json=json;
    }
    @KafkaListener(topics="tour-notices",groupId="mail")
    void accept(String payload) {
        var n=json.readValue(payload,Notice.class);
        db.update("insert into delivery(id,email,message) values(?,?,?) on conflict do nothing",n.id(),n.email(),n.message());
    }
    @Scheduled(fixedDelay=5000)
    void deliver() {
        for(var row:db.queryForList("select * from delivery where sent is null and retry_at<=now() order by retry_at limit 20")) {
            var letter=new SimpleMailMessage();
            letter.setFrom("support@mountain.test");
            letter.setTo((String)row.get("email"));
            letter.setSubject("Mountain Tours");
            letter.setText((String)row.get("message"));
            try {
                mail.send(letter);
                db.update("update delivery set sent=now() where id=?",row.get("id"));
            } catch(MailException ex) {
                db.update("update delivery set attempts=attempts+1,retry_at=now()+interval '1 minute' where id=?",row.get("id"));
            }
        }
    }
}
