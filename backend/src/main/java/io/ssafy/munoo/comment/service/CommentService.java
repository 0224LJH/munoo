package io.ssafy.munoo.comment.service;

import io.ssafy.munoo.comment.dto.CommentGenerationRequestDto;
import io.ssafy.munoo.comment.dto.CommentInfoDto;
import io.ssafy.munoo.comment.repository.CommentLikeRepository;
import io.ssafy.munoo.comment.repository.CommentRepository;
import io.ssafy.munoo.comment.repository.entity.Comment;
import io.ssafy.munoo.comment.repository.entity.CommentLike;
import io.ssafy.munoo.comment.repository.entity.CommentLikeId;
import io.ssafy.munoo.event.comment.GiveCommentLikeEvent;
import io.ssafy.munoo.event.publisher.MasterEventPublisher;
import io.ssafy.munoo.global.exception.ArgumentException;
import io.ssafy.munoo.global.exception.LikeException;
import io.ssafy.munoo.global.exception.NoAuthorityException;
import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.moment.repository.entity.Moment;
import io.ssafy.munoo.moment.service.MomentService;
import io.ssafy.munoo.notification.repository.entity.NotificationType;
import io.ssafy.munoo.notification.service.NotificationService;
import io.ssafy.munoo.ranking.enums.ScoreAction;
import io.ssafy.munoo.ranking.service.RankingService;
import io.ssafy.munoo.security.dto.MunooUserDetails;
import io.ssafy.munoo.user.repository.entity.User;
import io.ssafy.munoo.user.service.UserService;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CommentService {
    private final RankingService rankingService;

    private final CommentDeleteService commentDeleteService;

    private final NotificationService notificationService;

    private final MomentService momentService;
    private final UserService userService;

    private final CommentRepository commentRepository;
    private final CommentLikeRepository commentLikeRepository;

    private final ApplicationEventPublisher eventPublisher;
    private final MasterEventPublisher masterEventPublisher;

    @Transactional
    public void addComment(MunooUserDetails user, CommentGenerationRequestDto requestDto) {
        if (!requestDto.getUserId().equals(user.getUser().getId())) {
            throw NoAuthorityException.forUser();
        }

        Moment moment = momentService.findById(requestDto.getMomentId());
        User author = userService.findById(requestDto.getUserId());

        Comment comment = Comment.builder()
                .text(requestDto.getText())
                .owner(author)
                .moment(moment)
                .build();

        if (requestDto.getParentCommentId() != null) {
            Comment parentComment = commentRepository.findById(requestDto.getParentCommentId())
                    .orElseThrow(() -> {
                        log.error("Parent Comment가 유실되었습니다. 요청 ID: {}", requestDto.getParentCommentId());
                        return ResourceNotFoundException.ofComment();
                    });
            if (parentComment.getParentComment() != null) {
                throw ArgumentException.ofRequest();
            }
            comment.setParentComment(parentComment);
        }

        commentRepository.save(comment);
        moment.setCommentCount(moment.getCommentCount() + 1);

        if (moment.getUser().getId().equals(requestDto.getUserId())) {
            return;
        }

        rankingService.addScore(moment.getId(), ScoreAction.COMMENT);

        List<User> eventListener = List.of(moment.getUser());

        notificationService.publishEvent(eventListener, author, NotificationType.NEW_COMMENT);

        masterEventPublisher.publishCreateCommentEvent(author.getId(), comment.getId());
    }

    @Transactional
    public void deleteComment(MunooUserDetails userDetails, Long commentId) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(ResourceNotFoundException::ofComment);

        if (!comment.getOwner().getId().equals(userDetails.getUser().getId())) {
            throw NoAuthorityException.forComment();
        }

        Moment moment = comment.getMoment();
        rankingService.addScore(moment.getId(), ScoreAction.DELETE_COMMENT);

        int count = commentDeleteService.getRelatedCommentCount(commentId);
        moment.setCommentCount(moment.getCommentCount() - count);

        commentDeleteService.deleteRelatedComment(commentId);
    }

    public List<CommentInfoDto> getCommentInfosOfMoment(Long momentId, Long userId, MunooUserDetails user) {
        if (!user.getUser().getId().equals(userId)) {
            log.debug("현재 사용자 id :{}, 접근 시도한 사용자 시점 id : {} , 모멘트 id: {}", user.getUser().getId(), userId, momentId);
            throw NoAuthorityException.forUser();
        }

        List<Comment> comments = commentRepository.findAllByMomentId(momentId);

        List<Long> ids = comments.stream().map(Comment::getId).toList();

        List<Long> likedIds = commentLikeRepository.findIsLikedByUserIdAndCommentIds(ids, userId);

        List<CommentInfoDto> result = new ArrayList<>();

        for (Comment c : comments) {
            result.add(CommentInfoDto.of(c, likedIds.contains(c.getId())));
        }

        return result;
    }

    @Transactional
    public void addCommentLike(MunooUserDetails userDetails, Long commentId, Long userId) {
        if (commentLikeRepository.existsById_CommentIdAndId_UserId(commentId, userId)) {
            throw LikeException.ofLikeExists();
        }

        Comment comment = commentRepository.findById(commentId).orElseThrow(ResourceNotFoundException::ofComment);

        User user = userService.findById(userId);

        if (!user.getId().equals(userDetails.getUser().getId())) {
            throw NoAuthorityException.forUser();
        }

        CommentLikeId commentLikeId = CommentLikeId.builder()
                .commentId(commentId)
                .userId(userId)
                .build();

        CommentLike commentLike = CommentLike.builder()
                .id(commentLikeId)
                .comment(comment)
                .user(user)
                .build();

        commentLikeRepository.save(commentLike);

        comment.setLikeCount(comment.getLikeCount() + 1);

        // GiveCommentLikeEvent 발행
        eventPublisher.publishEvent(new GiveCommentLikeEvent(userId, commentId));

        if (userId.equals(comment.getOwner().getId())) {
            return;
        }

        rankingService.addScore(comment.getMoment().getId(), ScoreAction.COMMENT_LIKE);

        List<User> eventListener = List.of(comment.getOwner());

        notificationService.publishEvent(eventListener, user, NotificationType.COMMENT_LIKE);

    }

    @Transactional
    public void deleteCommentLike(MunooUserDetails userDetails, Long commentId, Long userId) {
        if (!commentLikeRepository.existsById_CommentIdAndId_UserId(commentId, userId)) {
            throw ResourceNotFoundException.ofLike();
        }

        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(ResourceNotFoundException::ofComment);

        User user = userService.findById(userId);

        if (!user.getId().equals(userDetails.getUser().getId())) {
            throw NoAuthorityException.forUser();
        }

        commentLikeRepository.deleteById_CommentIdAndId_UserId(commentId, userId);
        comment.setLikeCount(comment.getLikeCount() - 1);

        if (!comment.getMoment().getUser().getId().equals(userId)) {
            rankingService.addScore(comment.getMoment().getId(), ScoreAction.COMMENT_UNLIKE);
        }
    }


}
