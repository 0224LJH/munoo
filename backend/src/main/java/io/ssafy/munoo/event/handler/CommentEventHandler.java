package io.ssafy.munoo.event.handler;

import org.springframework.stereotype.Component;

import io.ssafy.munoo.comment.repository.CommentLikeRepository;
import io.ssafy.munoo.comment.repository.CommentRepository;
import io.ssafy.munoo.comment.repository.entity.Comment;
import io.ssafy.munoo.event.comment.CreateCommentEvent;
import io.ssafy.munoo.event.comment.GiveCommentLikeEvent;
import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.stamp.entity.ActionType;
import io.ssafy.munoo.stamp.entity.Stamp;
import io.ssafy.munoo.stamp.enums.ProgramGroupType;
import io.ssafy.munoo.stamp.service.CommentStampService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class CommentEventHandler {

    private final CommentRepository commentRepository;
    private final CommentStampService commentStampService;
    private final CommentLikeRepository commentLikeRepository;
    @Transactional
    public void handleCreateCommentEvent(CreateCommentEvent event) {
        Long userId = event.getUserId();

        Integer commentCount = commentRepository.countByUserId(userId);

        commentStampService.checkAchievements(userId, Stamp.findByActionType(ActionType.CREATE_COMMENT), commentCount);
    }

    @Transactional
    public void handleGiveCommentLikeEvent(GiveCommentLikeEvent event) {
        Long userId = event.getUserId();

        Integer givedLikeCount = commentLikeRepository.countByCommentId(event.getCommentId());

        commentStampService.checkAchievements(userId, Stamp.findByActionType(ActionType.GIVE_COMMENT_LIKE), givedLikeCount);

        Comment comment = commentRepository.findById(event.getCommentId())
                .orElseThrow(ResourceNotFoundException::ofComment);

        Integer gotLikeCount = comment.getLikeCount();

        commentStampService.checkAchievements(userId, Stamp.findByActionType(ActionType.GET_COMMENT_LIKE), gotLikeCount);
    }
}
