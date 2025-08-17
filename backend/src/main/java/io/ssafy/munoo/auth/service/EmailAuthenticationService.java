package io.ssafy.munoo.auth.service;

import io.ssafy.munoo.auth.dto.VerifyInfoDto;
import io.ssafy.munoo.global.exception.auth.AuthException;
import io.ssafy.munoo.global.exception.auth.EmailException;
import jakarta.mail.Message.RecipientType;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailAuthenticationService {


    private final ResourceLoader resourceLoader;
    private final JavaMailSender javaMailSender;
    private final Map<String, VerifyInfoDto> verifyCodeMap = new ConcurrentHashMap<>();

    public void sendEmail(String email, MimeMessage form) {
        try {
            javaMailSender.send(form);
        } catch (Exception e) {
            log.error("이메일 전송 실패 :{}", e.getMessage());
            throw EmailException.failToSendEmail();
        }
    }

    public String createVerificationCode() {

        String code = UUID.randomUUID().toString().replace("-", "").substring(0, 8);

        log.info("생성된 랜덤 인증코드:{}", code);

        return code;
    }

    public void saveVerificationCode(String email, String code) {
        VerifyInfoDto verifyInfoDto = VerifyInfoDto.builder().code(code).expiredAt(LocalDateTime.now().plusMinutes(5))
                .build();

        verifyCodeMap.put(email, verifyInfoDto);
    }

    public void checkVerificationCode(String email, String code) {
        VerifyInfoDto info = verifyCodeMap.get(email);

        if (info == null || info.getCode() == null) {
            throw EmailException.notFound();
        }

        if (LocalDateTime.now().isAfter(info.getExpiredAt())) {
            verifyCodeMap.remove(email);
            throw EmailException.expired();
        }

        boolean isValid = info.getCode().equals(code);

        if (isValid) {
            verifyCodeMap.remove(email);
            return;
        }

        throw AuthException.mismatchCode();
    }

    public MimeMessage createEmailForm(String email, String code) {
        try {
            MimeMessage message = javaMailSender.createMimeMessage();

            message.addRecipients(RecipientType.TO, email);

            String htmlTemplate = readEmailTemplate("email-code.html");

            message.setSubject("Munoo - 이메일 인증 코드를 확인해주세요");

            String htmlContent = htmlTemplate.replace("{{code}}", code);

            message.setText(htmlContent, "utf-8", "html");
            message.setFrom(new InternetAddress("Munoo@culture.com", "Munoo"));
            return message;
        } catch (Exception e) {
            log.error("이메일 폼 생성 실패 :{}", e.getMessage());
            throw EmailException.failToCreateEmailForm();
        }
    }

    public MimeMessage createRePasswordEmailForm(String email, String code) {
        try {
            MimeMessage message = javaMailSender.createMimeMessage();

            message.addRecipients(RecipientType.TO, email);

            String htmlTemplate = readEmailTemplate("re-password.html");

            message.setSubject("Munoo - 임시 비밀번호 안내");

            String htmlContent = htmlTemplate.replace("{{code}}", code);

            message.setText(htmlContent, "utf-8", "html");
            message.setFrom(new InternetAddress("Munoo@culture.com", "Munoo"));
            return message;
        } catch (Exception e) {
            log.error("이메일 폼 생성 실패 :{}", e.getMessage());
            throw EmailException.failToCreateEmailForm();
        }
    }

    private String readEmailTemplate(String templateName) throws IOException {
        Resource resource = resourceLoader.getResource("classpath:/templates/" + templateName);
        return Files.readString(resource.getFile().toPath(), StandardCharsets.UTF_8);
    }
}
