package mountain;

import java.util.*;
import org.springframework.dao.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
class Api {
    static ResponseStatusException error(int status, String reason) {
        return new ResponseStatusException(HttpStatus.valueOf(status), reason);
    }

    static String required(String value, int max) {
        if (value == null || value.isBlank() || value.length() > max)
            throw error(400, "Проверьте обязательные поля");
        return value.strip();
    }

    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<?> failure(ResponseStatusException e) {
        return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", String.valueOf(e.getReason())));
    }

    @ExceptionHandler(EmptyResultDataAccessException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    Map<String,String> missing() { return Map.of("message","Запись не найдена"); }

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    Map<String,String> conflict() { return Map.of("message","Данные уже существуют или нарушают ограничения"); }
}
