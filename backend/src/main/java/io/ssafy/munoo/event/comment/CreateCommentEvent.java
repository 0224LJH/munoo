package io.ssafy.munoo.event.comment;

import lombok.Getter;

@Getter
public class CreateCommentEvent{
    private final Long userId;
    private final Long commentId;

    public CreateCommentEvent(Long userId, Long commentId) {
        this.userId = userId;
        this.commentId = commentId;
    }
}
