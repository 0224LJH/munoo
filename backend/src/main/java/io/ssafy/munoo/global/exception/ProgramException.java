package io.ssafy.munoo.global.exception;

public class ProgramException extends BaseException {
    public ProgramException(String message) {
        super(message);
    }

    public static ProgramException ofSubscribtion() {
        return new ProgramException("이미 존재하는 구독입니다.");
    }
}
