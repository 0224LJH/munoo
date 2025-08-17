package io.ssafy.munoo.event.moment;

import lombok.Getter;

@Getter
public class GiveMomentLikeEvent {
    private final Long userId;
    private final Long momentId;

    public GiveMomentLikeEvent(Long userId, Long momentId) {
        this.userId = userId;
        this.momentId = momentId;
    }
}
