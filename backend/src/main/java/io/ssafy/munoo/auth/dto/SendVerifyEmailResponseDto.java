package io.ssafy.munoo.auth.dto;

import io.ssafy.munoo.user.dto.ExistUserDto;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SendVerifyEmailResponseDto {
    private ExistUserDto existUserInfo;
}