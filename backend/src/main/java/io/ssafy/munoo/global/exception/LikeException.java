package io.ssafy.munoo.global.exception;

public class LikeException extends BaseException {
    public LikeException(String message) {
        super(message);
    }

    public static LikeException ofLikeExists() {
        return new LikeException("이미 좋아요 하였습니다.");
    }
}
