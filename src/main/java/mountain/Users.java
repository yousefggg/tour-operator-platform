package mountain;

import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.context.annotation.Profile;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Value;
import static mountain.Api.*;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.ApplicationArguments;

@RestController
@Profile("users")
@RequestMapping("/api/v1/auth")
class Users implements ApplicationRunner {
    private final JdbcTemplate db;
    private final SecretKey key;
    private final BCryptPasswordEncoder passwords = new BCryptPasswordEncoder(12);
    @Value("${ADMIN_EMAIL:}") String admin;
    @Value("${ADMIN_PASSWORD:}") String initial;

    Users(JdbcTemplate db,@Value("${JWT_SECRET}") String secret) {
        this.db=db;
        key=Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }
    record Input(String email,String login,String password) {}
    record Change(String old_password,String new_password) {}
    record Refresh(UUID refresh) {}

    String email(String s) {
        String e=required(s,254).toLowerCase(Locale.ROOT);
        if(!e.matches("[^@\\s]+@[^@\\s]+[.][^@\\s]+")) throw error(400,"Проверьте email");
        return e;
    }
    String hash(String s) {
        if(s==null || s.isBlank() || s.length()<8 || s.getBytes(StandardCharsets.UTF_8).length>72)
            throw error(400,"Пароль от 8 символов до 72 байт");
        return passwords.encode(s);
    }
    public void run(ApplicationArguments args) {
        if(!admin.isBlank() && !initial.isBlank())
            db.update("insert into accounts values(?,?,?,?,'admin') on conflict do nothing",
                UUID.randomUUID(),email(admin),"admin",hash(initial));
    }

    @PostMapping("/register") @Transactional
    void register(@RequestBody Input in) {
        String address=email(in.email);
        db.update("insert into accounts values(?,?,?,?,'user')",
            UUID.randomUUID(),address,required(in.login,80),hash(in.password));
        Events.enqueue(db,address,"Регистрация завершена");
    }

    @PostMapping("/login") @Transactional
    Map<String,Object> login(@RequestBody Input in) {
        var row=db.queryForList("select * from accounts where email=? for update",email(in.email));
        if(row.isEmpty() || in.password==null || in.password.getBytes(StandardCharsets.UTF_8).length>72 ||
            !passwords.matches(in.password,(String)row.getFirst().get("password_hash")))
            throw error(401,"Неверный email или пароль");
        return issue((UUID)row.getFirst().get("id"));
    }
    Map<String,Object> issue(UUID id) {
        var a=db.queryForMap("select login,email,role from accounts where id=?",id);
        UUID sid=UUID.randomUUID(), refresh=UUID.randomUUID();
        db.update("insert into sessions values(?,?,?,now()+interval '7 days')",sid,id,refresh);
        String jwt=Jwts.builder().subject(id.toString()).id(sid.toString()).claim("role",a.get("role"))
            .expiration(new Date(System.currentTimeMillis()+900000)).signWith(key).compact();
        a.put("token",jwt);
        a.put("refresh",refresh);
        return a;
    }
    @Transactional @PostMapping("/refresh")
    Map<String,Object> rotate(@RequestBody Refresh r) {
        var ids=db.queryForList("delete from sessions where refresh=? and expires>now() returning owner",UUID.class,r.refresh);
        if(ids.isEmpty()) throw error(401,"Войдите снова");
        return issue(ids.getFirst());
    }
    UUID session(String auth) {
        try {
            if(!auth.startsWith("Bearer ")) throw error(401,"Войдите снова");
            return UUID.fromString(Jwts.parser().verifyWith(key).build().parseSignedClaims(auth.substring(7)).getPayload().getId());
        } catch(JwtException|IllegalArgumentException ex) {throw error(401,"Сессия истекла");}
    }
    @GetMapping("/me")
    Member me(@RequestHeader("Authorization") String auth) {
        var list=db.query("select a.* from accounts a join sessions s on a.id=s.owner where s.id=? and expires>now()",
            (r,i)->new Member(r.getObject("id",UUID.class),r.getString("email"),r.getString("login"),r.getString("role")),session(auth));
        if(list.isEmpty()) throw error(401,"Войдите снова");
        return list.getFirst();
    }
    @PostMapping("/logout")
    void logout(@RequestBody Refresh r) { db.update("delete from sessions where refresh=?",r.refresh); }

    @PutMapping("/update") @Transactional
    Member update(@RequestHeader("Authorization") String auth,@RequestBody Input in) {
        Member m=me(auth);
        db.update("update accounts set email=?,login=? where id=?",in.email==null?m.email():email(in.email),
            in.login==null?m.login():required(in.login,80),m.id());
        return me(auth);
    }
    @PostMapping("/change-password") @Transactional
    void change(@RequestHeader("Authorization") String auth,@RequestBody Change c) {
        UUID id=me(auth).id();
        String old=db.queryForObject("select password_hash from accounts where id=? for update",String.class,id);
        if(c.old_password==null || c.old_password.getBytes(StandardCharsets.UTF_8).length>72 ||
            !passwords.matches(c.old_password,old)) throw error(400,"Неверный текущий пароль");
        db.update("update accounts set password_hash=? where id=?",hash(c.new_password),id);
        db.update("delete from sessions where owner=? and id<>?",id,session(auth));
    }
}
