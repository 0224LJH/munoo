package io.ssafy.munoo.auth.controller;

import io.ssafy.munoo.auth.dto.OauthLoginRequestDto;
import io.ssafy.munoo.auth.dto.LoginResponseDto;
import io.ssafy.munoo.auth.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/oauth/google")
    public ResponseEntity<LoginResponseDto> googleOAuthLogin(@RequestBody OauthLoginRequestDto request, HttpServletRequest httpServletRequest) {
        LoginResponseDto result = authService.handleOauthLogin(request, httpServletRequest);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/oauth/naver")
    public ResponseEntity<LoginResponseDto> naverOAuthLogin(@RequestBody OauthLoginRequestDto request, HttpServletRequest httpServletRequest) {
        LoginResponseDto result = authService.handleOauthLogin(request, httpServletRequest);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/oauth/kakao")
    public ResponseEntity<LoginResponseDto> kakaoOAuthLogin(@RequestBody OauthLoginRequestDto request, HttpServletRequest httpServletRequest) {
        LoginResponseDto result = authService.handleOauthLogin(request, httpServletRequest);
        return ResponseEntity.ok(result);
    }
} 