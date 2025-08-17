package io.ssafy.munoo.global.exception;

import io.ssafy.munoo.global.exception.dto.ExceptionResponseDto;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionControllerAdvice {

    @ExceptionHandler(BaseException.class)
    public ResponseEntity<?> resourceNotFoundExceptionHandler(BaseException e) {
        return ResponseEntity.badRequest().body(ExceptionResponseDto.of(e));
    }
}
