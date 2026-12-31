package mountain;

import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.context.annotation.Profile;
import org.springframework.http.client.SimpleClientHttpRequestFactory;

record Member(UUID id, String email, String login, String role) {
    void requireAdmin() {
        if (!"admin".equals(role)) throw Api.error(403,"Нужна роль администратора");
    }
}

@Component
@Profile({"tours","bookings","chat"})
class Identity {
    static RestClient client(String base) {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(2500);
        factory.setReadTimeout(6000);
        return RestClient.builder().baseUrl(base).requestFactory(factory).build();
    }
    private final RestClient users = client("http://users:8081");

    Member resolve(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer "))
            throw Api.error(401,"Войдите в систему");
        try {
            return users.get().uri("/api/v1/auth/me").header("Authorization",authorization)
                .retrieve().body(Member.class);
        } catch (HttpClientErrorException e) {
            throw Api.error(401,"Сессия истекла");
        }
    }
}
