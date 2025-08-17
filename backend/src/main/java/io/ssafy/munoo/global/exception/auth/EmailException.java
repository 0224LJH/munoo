package io.ssafy.munoo.global.exception.auth;

import io.ssafy.munoo.global.exception.BaseException;
import lombok.Getter;

@Getter
public class EmailException extends BaseException {

    public EmailException(String message) {
        super(message);
    }

    public static EmailException expired() {
        return new EmailException("인증 코드 만료");
    }

    public static EmailException notFound() {
        return new EmailException("인증 정보가 존재하지 않음");
    }

    public static EmailException failToCreateEmailForm() {
        return new EmailException("이메일 폼 생성 실패");
    }

    public static EmailException failToSendEmail() {
        return new EmailException("이메일 전송 실패");
    }

    public static EmailException invalidCode() {
        return new EmailException("인증 코드가 유효하지 않음");
    }
}
