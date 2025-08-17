package io.ssafy.munoo.comment.repository;

import io.ssafy.munoo.comment.repository.entity.Comment;
import io.ssafy.munoo.comment.repository.entity.CommentLike;
import io.ssafy.munoo.comment.repository.entity.CommentLikeId;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface CommentLikeRepository extends JpaRepository<CommentLike, CommentLikeId> {
    void deleteByCommentId(Long momentId);

    void deleteById_CommentIdAndId_UserId(Long commentId, Long userId);

    @Query("select count(cl) from CommentLike cl where cl.comment.id = :commentId")
    Integer countByCommentId(Long commentId);

    boolean existsById_CommentIdAndId_UserId(Long commentId, Long userId);

    @Query("Select c.id.commentId from CommentLike c where c.id.commentId in :commentIds and c.id.userId = :userId")
    List<Long> findIsLikedByUserIdAndCommentIds(List<Long> commentIds, Long userId);

    List<CommentLike> deleteByCommentIn(List<Comment> comments);
}
