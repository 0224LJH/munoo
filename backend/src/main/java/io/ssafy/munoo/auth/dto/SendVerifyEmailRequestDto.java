package io.ssafy.munoo.auth.dto;

import lombok.Getter;

@Getter
public class SendVerifyEmailRequestDto extends EmailRequestDto {
    private Boolean isJoin;
}