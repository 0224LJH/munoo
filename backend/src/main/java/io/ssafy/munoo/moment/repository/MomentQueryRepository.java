package io.ssafy.munoo.moment.repository;

import io.ssafy.munoo.moment.dto.BriefMomentInfoDto;
import io.ssafy.munoo.moment.repository.entity.Moment;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface MomentQueryRepository extends JpaRepository<Moment, Long> {

    @Query("""
               SELECT new io.ssafy.munoo.moment.dto.BriefMomentInfoDto(
                m.id,m.title,m.content,i.imageUrl,m.program.name,m.type
               )
               FROM Moment m
               LEFT JOIN MomentImage i
               ON i.moment = m AND i.imageUrl LIKE 'thumb%'
               WHERE m.user.id in (
                   SELECT f.followee.id
                   FROM Follow f
                   WHERE f.follower.id = :userId
               )
               AND m.createdAt > :sinceDate
               AND m.program.id = :programId
               ORDER BY m.createdAt desc
            """)
    List<BriefMomentInfoDto> getFollowingNewMomentOfProgram(@Param("userId") Long userId,
                                                            @Param("programId") Long programId,
                                                            @Param("sinceDate") LocalDateTime sinceDate,
                                                            @Param("count") Integer count);
}
