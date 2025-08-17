package io.ssafy.munoo.global.exception.user;

import io.ssafy.munoo.global.exception.BaseException;
import lombok.Getter;

@Getter
public class UserException extends BaseException {

    public UserException(String message) {
        super(message);
    }

    public static UserException alreadyExistEmail() {
        return new UserException("이미 존재하는 이메일입니다");
    }

    public static UserException alreadyExistHandle() {
        return new UserException("이미 존재하는 핸들입니다.");
    }

    public static UserException mismatchPassword() {
        return new UserException("비밀번호가 일치하지 않습니다.");
    }

    public static UserException invalidPassword() {
        return new UserException("비밀번호가 유효하지 않습니다.");
    }
}
