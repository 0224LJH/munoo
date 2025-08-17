package io.ssafy.munoo.global.exception;

public class BaseException extends RuntimeException {

    public BaseException(String message) {
        super(message);
    }

    @Override
    public synchronized Throwable fillInStackTrace() {
        return null;
    }
}
