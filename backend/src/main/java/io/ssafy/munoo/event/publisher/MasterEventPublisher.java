package io.ssafy.munoo.event.publisher;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

import io.ssafy.munoo.event.comment.CreateCommentEvent;
import io.ssafy.munoo.event.comment.GiveCommentLikeEvent;
import io.ssafy.munoo.event.follow.FollowEvent;
import io.ssafy.munoo.event.moment.CreateMomentEvent;
import io.ssafy.munoo.event.moment.GiveMomentLikeEvent;
import io.ssafy.munoo.event.program.SubscribeProgramEvent;
import io.ssafy.munoo.event.ticket.CreateTicketEvent;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class MasterEventPublisher {
    private final ApplicationEventPublisher eventPublisher;

    public void publishCreateMomentEvent(Long userId, Long momentId) {
        CreateMomentEvent event = new CreateMomentEvent(userId, momentId);
        eventPublisher.publishEvent(event);
    }

    public void publishGiveMomentLikeEvent(Long userId, Long momentId) {
        GiveMomentLikeEvent event = new GiveMomentLikeEvent(userId, momentId);
        eventPublisher.publishEvent(event);
    }

    public void publishCreateCommentEvent(Long userId, Long commentId) {
        CreateCommentEvent event = new CreateCommentEvent(userId, commentId);
        eventPublisher.publishEvent(event);
    }

    public void publishGiveCommentLikeEvent(Long userId, Long commentId) {
        GiveCommentLikeEvent event = new GiveCommentLikeEvent(userId, commentId);
        eventPublisher.publishEvent(event);
    }

    public void publishSubscribeProgramEvent(Long userId, Long programId) {
        SubscribeProgramEvent event = new SubscribeProgramEvent(userId, programId);
        eventPublisher.publishEvent(event);
    }

    public void publishCreateTicketEvent(Long userId, Long ticketId) {
        CreateTicketEvent event = new CreateTicketEvent(userId, ticketId);
        eventPublisher.publishEvent(event);
    }

    public void publishFollowEvent(Long followerId, Long followeeId) {
        FollowEvent event = new FollowEvent(followerId, followeeId);
        eventPublisher.publishEvent(event);
    }
}
