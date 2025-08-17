package io.ssafy.munoo.event.program;

import lombok.Getter;

@Getter
public class SubscribeProgramEvent {
    private final Long userId;
    private final Long programId;

    public SubscribeProgramEvent(Long userId, Long programId) {
        this.userId = userId;
        this.programId = programId;
    }
}
