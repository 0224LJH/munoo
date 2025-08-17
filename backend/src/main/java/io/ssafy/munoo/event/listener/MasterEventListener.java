package io.ssafy.munoo.event.listener;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import io.ssafy.munoo.event.comment.CreateCommentEvent;
import io.ssafy.munoo.event.comment.GiveCommentLikeEvent;
import io.ssafy.munoo.event.handler.CommentEventHandler;
import io.ssafy.munoo.event.handler.FollowEventHandler;
import io.ssafy.munoo.event.handler.MomentEventHandler;
import io.ssafy.munoo.event.handler.ProgramEventHandler;
import io.ssafy.munoo.event.handler.TicketEventHandler;
import io.ssafy.munoo.event.moment.CreateMomentEvent;
import io.ssafy.munoo.event.moment.GiveMomentLikeEvent;
import io.ssafy.munoo.event.follow.FollowEvent;
import io.ssafy.munoo.event.program.SubscribeProgramEvent;
import io.ssafy.munoo.event.ticket.CreateTicketEvent;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class MasterEventListener {

    private final MomentEventHandler momentEventHandler;
    private final CommentEventHandler commentEventHandler;
    private final FollowEventHandler followEventHandler;
    private final ProgramEventHandler programEventHandler;
    private final TicketEventHandler ticketEventHandler;

    @EventListener
    public void handleCreateMomentEvent(CreateMomentEvent event) {
        momentEventHandler.handleCreateMomentEvent(event);
    }

    @EventListener
    public void handleCreateCommentEvent(CreateCommentEvent event) {
        commentEventHandler.handleCreateCommentEvent(event);
    }

    @EventListener
    public void handleGiveMomentLikeEvent(GiveMomentLikeEvent event) {
        momentEventHandler.handleGiveMomentLikeEvent(event);
    }

    @EventListener
    public void handleGiveCommentLikeEvent(GiveCommentLikeEvent event) {
        commentEventHandler.handleGiveCommentLikeEvent(event);
    }

    @EventListener
    public void handleFollowEvent(FollowEvent event) {
        followEventHandler.handleFollowEvent(event);
    }

    @EventListener
    public void handleSubscribeProgramEvent(SubscribeProgramEvent event) {
        programEventHandler.handleSubscribeProgramEvent(event);
    }

    @EventListener
    public void handleCreateTicketEvent(CreateTicketEvent event) {
        ticketEventHandler.handleCreateTicketEvent(event);
    }
}