package io.ssafy.munoo.comment.service;

import io.ssafy.munoo.comment.repository.CommentLikeRepository;
import io.ssafy.munoo.comment.repository.CommentRepository;
import io.ssafy.munoo.comment.repository.entity.Comment;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CommentDeleteService {

    private final CommentRepository commentRepository;
    private final CommentLikeRepository commentLikeRepository;

    @Transactional
    public void deleteAllCommentOf(Long momentId) {
        List<Comment> comments = commentRepository.findAllByMomentId(momentId);

        commentLikeRepository.deleteByCommentIn(comments);

        commentRepository.orphanComments(comments);
        commentRepository.deleteByMomentId(momentId);
    }

    public int deleteRelatedComment(Long commentId) {
        List<Comment> comments = commentRepository.findAllRelatedById(commentId);

        commentLikeRepository.deleteByCommentIn(comments);
        commentRepository.orphanComments(comments);
        commentRepository.deleteAllIn(comments);

        return comments.size();
    }

    public int getRelatedCommentCount(Long commentId) {
        return commentRepository.countRelatedComments(commentId);
    }
}
