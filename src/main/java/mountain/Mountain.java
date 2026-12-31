package mountain;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class Mountain {
    public static void main(String[] args) {
        SpringApplication.run(Mountain.class, args);
    }
}
