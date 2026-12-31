package mountain;

import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.context.annotation.Profile;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Value;
import static mountain.Api.*;
import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import org.springframework.web.socket.config.annotation.*;
import tools.jackson.databind.ObjectMapper;
import java.util.concurrent.ConcurrentHashMap;
import java.io.IOException;

@RestController
@Profile("chat")
@EnableWebSocket
@RequestMapping("/api/v1/chat/admin/conversations")
class Chat extends TextWebSocketHandler implements WebSocketConfigurer {
    private final JdbcTemplate db;
    private final Identity identity;
    private final ObjectMapper json;
    private final Map<WebSocketSession,UUID> rooms=new ConcurrentHashMap<>();
    Chat(JdbcTemplate db,Identity identity,ObjectMapper json) {
        this.db=db;
        this.identity=identity;
        this.json=json;
    }
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(this,"/api/v1/chat/ws");
    }
    @GetMapping
    List<?> conversations(@RequestHeader("Authorization") String auth) {
        identity.resolve(auth).requireAdmin();
        return db.queryForList("""
            select id as "ID",user_id as "UserID",login as "Login",status as "Status",updated_at::text as "UpdatedAt"
            from conversations order by updated_at desc
            """);
    }
    @GetMapping("/{id}")
    List<?> messages(@RequestHeader("Authorization") String auth,@PathVariable UUID id) {
        identity.resolve(auth).requireAdmin();
        return history(id);
    }
    @PostMapping("/{id}/close")
    void close(@RequestHeader("Authorization") String auth,@PathVariable UUID id) {
        identity.resolve(auth).requireAdmin();
        db.update("update conversations set status='closed' where id=?",id);
    }
    static final String MESSAGE="""
        id::text as "ID",conversation_id as "ConversationID",sender_role as "SenderRole",
        body as "Text",created_at::text as "CreatedAt"
        """;
    List<?> history(UUID id) {
        return db.queryForList("select * from (select "+MESSAGE+" from messages where conversation_id=? order by id desc limit 200) recent order by \"ID\"::bigint",id);
    }
    void send(WebSocketSession ws,Object data) throws IOException {
        synchronized(ws) {
            if(ws.isOpen()) ws.sendMessage(new TextMessage(json.writeValueAsString(data)));
        }
    }
    record Frame(String token,String action,String conversation_id,String text) {}
    protected void handleTextMessage(WebSocketSession ws,TextMessage msg) throws Exception {
        var f=json.readValue(msg.getPayload(),Frame.class);
        var attrs=ws.getAttributes();
        if(f.token!=null) {
            rooms.remove(ws);
            attrs.put("auth","Bearer "+required(f.token,4096));
        }
        Member m=identity.resolve((String)attrs.get("auth"));
        boolean admin="admin".equals(m.role());
        if(f.token!=null) {
            if(!admin) {
                UUID room=db.queryForObject("""
                    insert into conversations(id,user_id,login) values(?,?,?)
                    on conflict(user_id) where status='open' do update set login=excluded.login returning id
                    """,UUID.class,UUID.randomUUID(),m.id(),m.login());
                rooms.put(ws,room);
                send(ws,history(room));
            }
            return;
        }
        if(admin && "join".equals(f.action)) {
            UUID room=UUID.fromString(f.conversation_id);
            rooms.put(ws,room);
            send(ws,history(room));
            return;
        }
        UUID room=rooms.get(ws);
        if(room==null || admin && !room.toString().equals(f.conversation_id)) {
            ws.close(CloseStatus.POLICY_VIOLATION);
            return;
        }
        var item=db.queryForMap("""
            insert into messages(conversation_id,sender_role,body)
            select id,?,? from conversations where id=? and status='open' and (user_id=? or ?) returning
            """+MESSAGE,m.role(),required(f.text,4000),room,m.id(),admin);
        db.update("update conversations set updated_at=now() where id=?",room);
        for(var entry:rooms.entrySet()) if(room.equals(entry.getValue())) {
            var peer=entry.getKey();
            try {
                identity.resolve((String)peer.getAttributes().get("auth"));
                send(peer,item);
            } catch(Exception ex) {
                rooms.remove(peer);
                peer.close(CloseStatus.POLICY_VIOLATION);
            }
        }
    }
    public void afterConnectionClosed(WebSocketSession ws,CloseStatus status) { rooms.remove(ws); }
}
