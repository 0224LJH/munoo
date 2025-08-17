package io.ssafy.munoo.security.handler;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.ssafy.munoo.global.dto.SimpleResponseDto;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationFailureHandler;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class LoginFailureHandler extends SimpleUrlAuthenticationFailureHandler {

    private final ObjectMapper objectMapper;

    @Override
    public void onAuthenticationFailure(HttpServletRequest request, HttpServletResponse response,
                                        AuthenticationException exception) throws IOException, ServletException {
        response.setStatus(401);
        response.setContentType("application/json; charset=UTF-8");
        SimpleResponseDto responseDto = SimpleResponseDto.builder().message("로그인 실패").build();
        response.getWriter().write(objectMapper.writeValueAsString(responseDto));
    }
}
