package io.ssafy.munoo.global.exception.dto;

import io.ssafy.munoo.global.exception.BaseException;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExceptionResponseDto {
    private String message;

    public static ExceptionResponseDto of(BaseException e) {
        return new ExceptionResponseDto(e.getMessage());
    }
}
