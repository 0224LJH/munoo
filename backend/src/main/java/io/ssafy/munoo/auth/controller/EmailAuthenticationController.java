package io.ssafy.munoo.auth.controller;

import io.ssafy.munoo.auth.dto.CheckVerifyEmailRequestDto;
import io.ssafy.munoo.auth.dto.CheckVerifyEmailResponseDto;
import io.ssafy.munoo.auth.dto.SendVerifyEmailRequestDto;
import io.ssafy.munoo.auth.dto.SendVerifyEmailResponseDto;
import io.ssafy.munoo.auth.service.EmailAuthenticationService;
import io.ssafy.munoo.global.exception.auth.EmailException;
import io.ssafy.munoo.user.dto.ExistUserDto;
import io.ssafy.munoo.user.service.UserService;
import jakarta.mail.internet.MimeMessage;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class EmailAuthenticationController {

    private final UserService userService;
    private final EmailAuthenticationService emailService;

    @PostMapping("/verification-code")
    public ResponseEntity<SendVerifyEmailResponseDto> sendVerificationCode(
            @Valid @RequestBody SendVerifyEmailRequestDto request) {
        String email = request.getEmail();

        ExistUserDto existUserInfo = userService.isExistEmail(email);

        SendVerifyEmailResponseDto response = SendVerifyEmailResponseDto.builder().existUserInfo(existUserInfo).build();

        // 가입시도 && 존재함
        if (request.getIsJoin() && existUserInfo.getIsExist()) {
            return ResponseEntity.badRequest().body(response);
        }

        // 가입시도 아님 -> 비밀번호 재설정임 (존재하지 않음 or 소셜 로그인임)
        if (!request.getIsJoin() && (!existUserInfo.getIsExist() || !existUserInfo.getProvider().equals("local"))) {
            return ResponseEntity.badRequest().body(response);
        }

        String code = emailService.createVerificationCode();

        emailService.saveVerificationCode(email, code);

        MimeMessage form = emailService.createEmailForm(email, code);

        emailService.sendEmail(email, form);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/verification-code/{code}")
    public ResponseEntity<CheckVerifyEmailResponseDto> checkVerificationCode(@PathVariable String code,
                                                                             @Valid @RequestBody CheckVerifyEmailRequestDto request) {
        if (code == null || code.isBlank()) {
            throw EmailException.invalidCode();
        }

        emailService.checkVerificationCode(request.getEmail(), code);

        CheckVerifyEmailResponseDto response = CheckVerifyEmailResponseDto.builder().isSuccess(true).build();

        return ResponseEntity.ok(response);
    }

}
