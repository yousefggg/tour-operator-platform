package mountain;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import java.util.UUID;

class ApiTest {
    @Test void rejectsEmptyOrOversizeInput() {
        assertEquals("Elbrus",Api.required(" Elbrus ",8));
        assertThrows(ResponseStatusException.class,()->Api.required(" ",20));
        assertThrows(ResponseStatusException.class,()->Api.required("abcdef",5));
    }
    @Test void requiresAdminRole() {
        var user=new Member(UUID.randomUUID(),"user@example.test","test","user");
        assertEquals(403,assertThrows(ResponseStatusException.class,user::requireAdmin).getStatusCode().value());
        new Member(user.id(),user.email(),user.login(),"admin").requireAdmin();
    }
}
