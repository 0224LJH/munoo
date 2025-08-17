package io.ssafy.munoo.global.exception;


public class ResourceNotFoundException extends BaseException {

    public ResourceNotFoundException(String message) {
        super(message);
    }

    public static ResourceNotFoundException ofUser() {
        return new ResourceNotFoundException("존재하지 않는 사용자입니다.");
    }

    public static ResourceNotFoundException ofUser(String message) {
        return new ResourceNotFoundException(message);
    }

    public static ResourceNotFoundException ofTicket() {
        return new ResourceNotFoundException("존재하지 않는 티켓입니다.");
    }

    public static ResourceNotFoundException ofMoment() {
        return new ResourceNotFoundException("존재하지 않는 모멘트입니다.");
    }

    public static ResourceNotFoundException ofComment() {
        return new ResourceNotFoundException("존재하지 않는 댓글입니다.");
    }

    public static ResourceNotFoundException ofProgram() {
        return new ResourceNotFoundException("존재하지 않는 축제/공연입니다.");
    }

    public static ResourceNotFoundException ofArtist() {
        return new ResourceNotFoundException("존재하지 않는 아티스트입니다.");
    }

    public static ResourceNotFoundException ofHall() {
        return new ResourceNotFoundException("존재하지 않는 공연장입니다.");
    }

    public static ResourceNotFoundException ofNotification() {
        return new ResourceNotFoundException("존재하지 않는 알림입니다.");
    }

    public static ResourceNotFoundException ofProfileStyle() {
        return new ResourceNotFoundException("존재하지 않는 프로필 스타일입니다.");
    }

    public static ResourceNotFoundException ofProfileItems() {
        return new ResourceNotFoundException("프로필 아이템이 존재하지 않습니다.");
    }

    public static ResourceNotFoundException ofProfileItem() {
        return new ResourceNotFoundException("존재하지 않는 프로필 아이템입니다.");
    }

    public static ResourceNotFoundException ofLike() {
        return new ResourceNotFoundException("존재하지 않는 좋아요입니다.");
    }
}
