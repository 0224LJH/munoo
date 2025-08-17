package io.ssafy.munoo.event.follow;

import lombok.Getter;

@Getter
public class FollowEvent {
    private final Long followerId;
    private final Long followeeId;

    public FollowEvent(Long followerId, Long followeeId) {
        this.followerId = followerId;
        this.followeeId = followeeId;
    }
}
