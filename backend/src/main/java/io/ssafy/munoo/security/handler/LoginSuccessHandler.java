package io.ssafy.munoo.security.handler;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.ssafy.munoo.security.dto.LoginResponseDto;
import io.ssafy.munoo.security.dto.MunooUserDetails;
import io.ssafy.munoo.user.repository.entity.User;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.LocalDateTime;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class LoginSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final ObjectMapper objectMapper;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        Long userId = null;

        if (authentication.getPrincipal() instanceof MunooUserDetails) {
            MunooUserDetails userDetails = (MunooUserDetails) authentication.getPrincipal();
            User user = userDetails.getUser();

            if(user == null){
                throw new RuntimeException("사용자 정보가 session에 존재하지 않습니다.");
            }
            userId = user.getId();
        }

        LoginResponseDto responseDto = LoginResponseDto.builder()
                .userId(userId)
                .loginTime(LocalDateTime.now())
                .build();

        response.setStatus(200);
        response.setContentType("application/json; charset=UTF-8");
        response.getWriter().write(objectMapper.writeValueAsString(responseDto));
    }
}
