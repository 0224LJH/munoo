package io.ssafy.munoo.ranking.repository;

import io.ssafy.munoo.moment.dto.BriefMomentInfoDto;
import io.ssafy.munoo.ranking.repository.entity.RankingScore;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RankScoreRepository extends JpaRepository<RankingScore, Long> {

    boolean existsByMomentId(Long momentId);

    Optional<RankingScore> findByMomentId(Long momentId);


    void deleteByMomentId(Long momentId);

    @Query("""
               SELECT new io.ssafy.munoo.moment.dto.BriefMomentInfoDto(
                   r.moment.id, r.moment.title, r.moment.content, i.imageUrl,r.moment.program.name, r.moment.type
               )
               FROM RankingScore r
               LEFT JOIN MomentImage i
               ON i.moment = r.moment AND i.imageUrl LIKE 'thumb%'
               WHERE r.programId = :programId
               ORDER BY r.score DESC
            """)
    List<BriefMomentInfoDto> findTopIdsByProgramId(@Param("programId") Long programId, Pageable pageable);
}
