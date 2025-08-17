package io.ssafy.munoo.moment.repository;

import io.ssafy.munoo.moment.dto.BriefMomentInfoDto;
import io.ssafy.munoo.moment.enums.MomentType;
import io.ssafy.munoo.moment.repository.entity.Moment;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface MomentRepository extends JpaRepository<Moment, Long> {
    @Query("select count(m) "
            + "from Moment m "
            + "where m.user.id = :userId")
    Integer countByUserId(Long userId);

    @Query("SELECT m.id "
            + "FROM Moment m "
            + "WHERE m.program.id = :programId "
            + "ORDER BY m.createdAt")
    List<Long> findByProgramId(Long programId, Pageable pageable);

    @Query("SELECT m.id "
            + "FROM Moment m "
            + "WHERE m.program.id = :programId "
            + "AND m.type = :momentType "
            + "ORDER BY m.createdAt")
    List<Long> findByProgramIdAndType(Long programId, MomentType momentType, Pageable pageable);


    @Query("SELECT m "
            + "FROM Moment m "
            + "WHERE m.user.id = :userId")
    List<Moment> findAllByUserId(Long userId);


    @Query("""
            SELECT new io.ssafy.munoo.moment.dto.BriefMomentInfoDto(
                m.id, m.title,m.content,i.imageUrl,m.program.name, m.type
            )
            FROM Moment m
            LEFT JOIN MomentImage i
            ON i.moment = m AND i.imageUrl LIKE 'thumb%'
            WHERE m.program.id = :programId
            ORDER BY m.createdAt
            """)
    Page<BriefMomentInfoDto> findBriefInfoByProgramId(Long programId, Pageable pageable);

    @Query("""
                SELECT new io.ssafy.munoo.moment.dto.BriefMomentInfoDto(
                    m.id, m.title, m.content, i.imageUrl, m.program.name, m.type
                )
                FROM Moment m
                LEFT JOIN MomentImage i
                   ON i.moment = m
                   AND i.imageUrl LIKE 'thumb%'
                WHERE m.program.id = :programId
                  AND m.type = :momentType
                ORDER BY m.createdAt
            """)
    Page<BriefMomentInfoDto> findBriefInfoOfTypeByProgramId(Long programId, MomentType momentType, Pageable pageable);
}
