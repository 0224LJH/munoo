package io.ssafy.munoo.notification.repository.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum NotificationType {
    FOLLOW("%s가 당신을 팔로우했습니다."),
    TAGGED("%s가 당신을 태그했습니다."),
    COMMENT_LIKE("%s가 당신의 댓글을 좋아합니다."),
    MOMENT_LIKE("%s가 당신의 모먼트를 좋아합니다."),
    NEW_COMMENT("%s가 새로운 댓글을 달았습니다."),
    NEW_MOMENT("%s가 새로운 모먼트를 게시했습니다.");

    private final String templateString;
}
