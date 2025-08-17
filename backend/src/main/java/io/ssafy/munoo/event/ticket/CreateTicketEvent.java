package io.ssafy.munoo.event.ticket;

import lombok.Getter;

@Getter
public class CreateTicketEvent{
    private final Long userId;
    private final Long ticketId;

    public CreateTicketEvent(Long userId, Long ticketId) {
        this.userId = userId;
        this.ticketId = ticketId;
    }
}
