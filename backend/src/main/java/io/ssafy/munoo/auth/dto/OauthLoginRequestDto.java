package io.ssafy.munoo.auth.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OauthLoginRequestDto {
    @NotBlank(message = "인증 코드는 필수입니다")
    private String code;
    
    @NotBlank(message = "프로바이더는 필수입니다")
    private String provider;
} 