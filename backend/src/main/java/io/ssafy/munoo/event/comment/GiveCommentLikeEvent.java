package io.ssafy.munoo.event.comment;;

import lombok.Getter;

@Getter
public class GiveCommentLikeEvent {
    private final Long userId;
    private final Long commentId;

    public GiveCommentLikeEvent(Long userId, Long commentId) {
        this.userId = userId;
        this.commentId = commentId;
    }
}
