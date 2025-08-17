package io.ssafy.munoo.comment.repository;

import io.ssafy.munoo.comment.repository.entity.Comment;
import java.util.List;
import java.util.Set;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findAllByMomentId(Long momentId);

    @Query("select c.id from Comment c where c.moment.id = :momentId and c.owner.id = :userId")
    Set<Long> findAllIdsByMomentIdAndUserId(Long momentId, Long userId);

    @Query("select count(c) from Comment c where c.owner.id = :userId")
    Integer countByUserId(Long userId);

    Integer countByMoment_Id(Long id);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("delete from Comment c where c.moment.id = :momentId")
    void deleteByMomentId(Long momentId);


    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update Comment c set c.parentComment = null where c in :comments")
    void orphanComments(List<Comment> comments);

    @Query("SELECT c FROM Comment c WHERE c.id = :commentId OR c.parentComment.id = :commentId")
    List<Comment> findAllRelatedById(Long commentId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("DELETE FROM Comment c WHERE c in :comments")
    void deleteAllIn(List<Comment> comments);

    @Query("SELECT COUNT(c) FROM Comment c WHERE c.id = :commentId OR c.parentComment.id = :commentId")
    int countRelatedComments(Long commentId);
}
