package io.ssafy.munoo.global.exception.auth;

import io.ssafy.munoo.global.exception.BaseException;

public class AuthException extends BaseException {

    public AuthException(String message) {
        super(message);
    }

    public static AuthException mismatchUserId() {
        return new AuthException("사용자 요청 권한이 없습니다.");
    }

    public static AuthException mismatchCode() {
        return new AuthException("인증 코드가 일치하지 않음");
    }
}
