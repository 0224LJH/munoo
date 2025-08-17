package io.ssafy.munoo.event.moment;

import lombok.Getter;

@Getter
public class CreateMomentEvent {
    private final Long userId;
    private final Long momentId;

    public CreateMomentEvent(Long userId, Long momentId) {
        this.userId = userId;
        this.momentId = momentId;
    }
}
