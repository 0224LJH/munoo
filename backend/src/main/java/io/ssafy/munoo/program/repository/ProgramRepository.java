package io.ssafy.munoo.program.repository;

import io.ssafy.munoo.program.repository.entity.Program;
import io.ssafy.munoo.recommend.dto.RecommendProgramDto;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ProgramRepository extends JpaRepository<Program, Long> {

    Page<Program> findByProgramGroupId(Long programGroupId,
                                       Pageable pageable);


    @Query("SELECT p FROM Program p JOIN Subscribe s ON s.program = p WHERE s.user.id = :userId")
    Page<Program> findSubscribedProgramsByUserId(@Param("userId") Long userId,
                                                 Pageable pageable);

    @Query("SELECT p FROM Program p JOIN Subscribe s ON s.program = p " +
            "WHERE s.user.id = :userId AND p.programGroup.id = :programGroupId")
    Page<Program> findSubscribedProgramsByUserAndGroup(@Param("userId") Long userId,
                                                       @Param("programGroupId") Long programGroupId,
                                                       Pageable pageable);

    Page<Program> findProgramByNameContaining(String keyword, Pageable pageable);

    // 날짜 제한이 있는 경우
    @Query("SELECT p FROM Program p WHERE p.programGroup.id = :programGroupId AND p.endDate >= :cutOffDate")
    Page<Program> findActiveProgramsByProgramGroupId(@Param("programGroupId") Long programGroupId,
                                                     @Param("cutOffDate") LocalDate cutOffDate,
                                                     Pageable pageable);

    @Query("SELECT p FROM Program p JOIN Subscribe s ON s.program = p " +
            "WHERE s.user.id = :userId AND p.endDate >= :cutOffDate")
    Page<Program> findActiveSubscribedProgramsByUserId(@Param("userId") Long userId,
                                                       @Param("cutOffDate") LocalDate cutOffDate,
                                                       Pageable pageable);

    @Query("SELECT p FROM Program p JOIN Subscribe s ON s.program = p " +
            "WHERE s.user.id = :userId AND p.programGroup.id = :programGroupId AND p.endDate >= :cutOffDate")
    Page<Program> findActiveSubscribedProgramsByUserAndGroup(@Param("userId") Long userId,
                                                             @Param("programGroupId") Long programGroupId,
                                                             @Param("cutOffDate") LocalDate cutOffDate,
                                                             Pageable pageable);

    @Query("SELECT p FROM Program p WHERE p.name LIKE CONCAT('%', :keyword, '%') AND p.endDate >= :cutOffDate")
    Page<Program> findActiveProgramByNameContaining(@Param("keyword") String keyword,
                                                    @Param("cutOffDate") LocalDate cutOffDate,
                                                    Pageable pageable);

    @Query("SELECT p FROM Program p WHERE p.endDate >= :cutOffDate")
    Page<Program> findActivePrograms(@Param("cutOffDate") LocalDate cutOffDate,
                                     Pageable pageable);


    @Query("SELECT p.kopisId FROM Program p WHERE p.kopisId IN :kopisIds")
    List<String> findExistProgramKopisIdsByKopisId(List<String> kopisIds);

    // 내가 구독하지 않은 프로그램 중 활성기간 조건을 만족하고, 좌석 규모/랭크 포함한 DTO 반환
    @Query("SELECT new io.ssafy.munoo.recommend.dto.RecommendProgramDto(p.id, p.rankPoint, h.seatScale, p.programGroup.id) "
            +
            "FROM Program p JOIN p.hall h " +
            "WHERE p.id NOT IN :excludedProgramIds AND p.startDate <= :twoWeeksLater AND p.endDate >= :today")
    List<RecommendProgramDto> findActivatedRecommendedProgramsByNotInSubscribedProgramIdList(
            @Param("excludedProgramIds") List<Long> excludedProgramIds,
            @Param("today") LocalDate today,
            @Param("twoWeeksLater") LocalDate twoWeeksLater
    );

    // 내가 구독한 프로그램들의 그룹 ID 집합
    @Query("SELECT DISTINCT p.programGroup.id FROM Program p WHERE p.id IN :programIds")
    Set<Long> findProgramGroupListByProgramIdList(@Param("programIds") List<Long> programIds);

    @Query("SELECT p " +
            "FROM Program p " +
            "WHERE p.endDate >= :twoWeeksLater " +
            "ORDER BY p.rankPoint DESC")
    List<Program> findHotPrograms(@Param("twoWeeksLater") LocalDate twoWeeksLater, Pageable pageable);

    @Query("SELECT p " +
            "FROM Program p " +
            "WHERE p.endDate >= :twoWeeksLater " +
            "AND p.animatedPosterUrl is NULL " +
            "ORDER BY p.rankPoint DESC")
    List<Program> findHotProgramsWithoutAnimation(@Param("twoWeeksLater") LocalDate twoWeeksLater, Pageable pageable);

    @Query("SELECT p " +
            "FROM Program p " +
            "WHERE p.id IN :programIds")
    List<Program> findTop10ProgramIdListBySubscribedProgramIdList(@Param("programIds") List<Long> programIds);

    @Query("SELECT p FROM Program p JOIN FETCH p.hall " +
            "WHERE p.startDate >= :startDate AND p.endDate <= :endDate")
    List<Program> findByDateRange(@Param("startDate") LocalDate startDate,
                                  @Param("endDate") LocalDate endDate);
}
