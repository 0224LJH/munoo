package io.ssafy.munoo.recommend.repository;

import io.ssafy.munoo.recommend.repository.entity.ProgramRecommend;
import io.ssafy.munoo.recommend.repository.entity.ProgramRecommendId;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ProgramRecommendRepository extends JpaRepository<ProgramRecommend, ProgramRecommendId> {
    @Query("SELECT pr.id.programId " +
            "FROM ProgramRecommend pr " +
            "WHERE pr.id.userId = :userId " +
            "AND pr.program.id NOT IN :subscribedProgramIdList " +
            "AND pr.program.endDate >= :twoWeeksLater " +
            "ORDER BY pr.totalPoint DESC ")
    List<Long> findTop10ProgramIdListByUserIdAndNotInSubscribedProgramIdList(
            @Param("userId") Long userId,
            @Param("subscribedProgramIdList") List<Long> subscribedProgramIdList,
            @Param("twoWeeksLater") LocalDate twoWeeksLater,
            Pageable pageable);
}
