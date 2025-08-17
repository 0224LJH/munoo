package io.ssafy.munoo.hall.repository;

import io.ssafy.munoo.hall.repository.entity.Hall;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface HallRepository extends JpaRepository<Hall,Long> {
    Optional<Hall> findHallByKopisId(String kopisId);
    //TODO: DB 생성되면 아래의 방식 vs 처음에 Hall의 KopisID 다 가져와서 조회하는 것 성능 비교해서 좋은 것으로 변경or유지하기

    @Query("SELECT h.kopisId FROM Hall h WHERE h.kopisId IN :kopisIds")
    List<String> findExistHallIdsByKopisIds(@Param("kopisIds") List<String> kopisIds);

    Hall getReferenceByKopisId(String kopisId);
}
