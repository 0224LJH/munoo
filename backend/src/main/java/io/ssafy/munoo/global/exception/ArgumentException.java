package io.ssafy.munoo.global.exception;

public class ArgumentException extends BaseException {

    public ArgumentException(String message) {
        super(message);
    }

    public static ArgumentException ofField(String fieldName) {
        return new ArgumentException(fieldName + "이 유효하지 않습니다.");
    }

    public static ArgumentException ofRequest() {
        return new ArgumentException("요청이 유효하지 않습니다.");
    }
}
