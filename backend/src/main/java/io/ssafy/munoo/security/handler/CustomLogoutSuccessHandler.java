package io.ssafy.munoo.security.handler;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.ssafy.munoo.global.dto.SimpleResponseDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.logout.LogoutSuccessHandler;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CustomLogoutSuccessHandler implements LogoutSuccessHandler {

    private final ObjectMapper objectMapper;


    @Override
    public void onLogoutSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication)
            throws IOException {

        response.setStatus(200);
        response.setContentType("application/json; charset=UTF-8");

        SimpleResponseDto responseDto = SimpleResponseDto.builder().message("로그아웃 성공").build();

        response.getWriter().write(objectMapper.writeValueAsString(responseDto));
    }
}
