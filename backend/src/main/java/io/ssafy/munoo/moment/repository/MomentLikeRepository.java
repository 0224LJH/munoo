package io.ssafy.munoo.moment.repository;

import io.ssafy.munoo.moment.repository.entity.MomentLike;
import io.ssafy.munoo.moment.repository.entity.MomentLikeId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface MomentLikeRepository extends JpaRepository<MomentLike, MomentLikeId> {
    void deleteById_MomentIdAndId_UserId(Long momentId, Long userId);

    void deleteByMomentId(Long momentId);

    boolean existsByMomentIdAndUserId(Long momentId, Long userId);

    @Query("select count(ml) from MomentLike ml where ml.moment.id = :momentId")
    Integer countByMomentId(Long momentId);

    boolean existsById_MomentIdAndId_UserId(Long momentId, Long userId);
}
