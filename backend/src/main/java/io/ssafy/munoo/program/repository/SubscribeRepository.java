package io.ssafy.munoo.program.repository;

import io.ssafy.munoo.program.repository.entity.Subscribe;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface SubscribeRepository extends JpaRepository<Subscribe, Long> {

    void deleteSubscribeByUser_IdAndProgram_Id(Long userId, Long programId);

    // 구독 중, startDate - 14days <= today <= endDate 사이인 프로그램을 가진 구독의 개수
    @Query("SELECT COUNT(s) "
            + "FROM Subscribe s "
            + "WHERE s.user.id = :userId "
            + "AND s.program.startDate <= :twoWeeksLater "
            + "AND s.program.endDate >= :today"
    )
    Integer countByUserIdAndProgramDateRange(Long userId, LocalDate twoWeeksLater, LocalDate today);

    // 내가 구독한 프로그램 ID 목록
    @Query("SELECT s.program.id FROM Subscribe s WHERE s.user.id = :userId")
    List<Long> findProgramIdListByUserId(@Param("userId") Long userId);

    @Query("SELECT s.program.id FROM Subscribe s WHERE s.user.id = :userId AND s.program.endDate >= :twoWeeksLater")
    List<Long> findActivatedProgramIdListByUserId(@Param("userId") Long userId,
                                                  @Param("twoWeeksLater") LocalDate twoWeeksLater);

    // 팔로위/팔로워들이 구독한 프로그램 중, 내 구독 목록에 없는 프로그램 ID 목록(활성/기간 조건 반영)
    @Query("SELECT DISTINCT s.program.id FROM Subscribe s " +
            "WHERE s.user.id IN :userIds " +
            "AND s.program.id NOT IN :excludedProgramIds " +
            "AND s.program.startDate <= :twoWeeksLater AND s.program.endDate >= :today")
    List<Long> findActivatedProgramIdListInUserIdListNotInMySubscribedProgramIdList(
            @Param("userIds") List<Long> userIds,
            @Param("excludedProgramIds") List<Long> excludedProgramIds,
            @Param("today") LocalDate today,
            @Param("twoWeeksLater") LocalDate twoWeeksLater
    );

    boolean existsByUser_IdAndProgram_Id(Long id, Long id1);
}
