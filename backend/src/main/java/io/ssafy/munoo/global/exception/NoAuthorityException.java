package io.ssafy.munoo.global.exception;

public class NoAuthorityException extends BaseException {

    public NoAuthorityException(String message) {
        super(message);
    }

    public static NoAuthorityException forMoment() {
        return new NoAuthorityException("해당 모멘트에 접근할 수 없습니다.");
    }

    public static NoAuthorityException forComment() {
        return new NoAuthorityException("해당 댓글에 접근할 수 없습니다.");
    }

    public static NoAuthorityException forUser() {
        return new NoAuthorityException("해당 사용자의 권한에 접근할 수 없습니다.");
    }

    public static NoAuthorityException forTicket() {
        return new NoAuthorityException("해당 티켓에 접근할 수 없습니다.");
    }
}
