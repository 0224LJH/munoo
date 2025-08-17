package io.ssafy.munoo.global.exception;


public class FollowException extends BaseException {

    public FollowException(String message) {
        super(message);
    }

    public static FollowException alreadyFollowed() {
        return new FollowException("이미 팔로우 중입니다.");
    }

    public static FollowException notFollowed() {
        return new FollowException("팔로우 중이지 않습니다.");
    }

    
}
