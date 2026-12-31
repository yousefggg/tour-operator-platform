package mountain.edge;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class Gateway {
    public static void main(String[] args) {
        SpringApplication.run(Gateway.class, args);
    }
    @Bean
    RouteLocator routes(RouteLocatorBuilder builder) {
        return builder.routes()
            .route("users",r->r.path("/api/v1/auth/**").uri("http://users:8081"))
            .route("tours",r->r.path("/api/v1/tours/**","/api/v1/admin/tours").uri("http://tours:8082"))
            .route("bookings",r->r.path("/api/v1/bookings/**").uri("http://bookings:8083"))
            .route("support",r->r.path("/api/v1/chat/ws").filters(f->f.preserveHostHeader()).uri("ws://chat:8084"))
            .route("history",r->r.path("/api/v1/chat/admin/**").uri("http://chat:8084"))
            .build();
    }
}
