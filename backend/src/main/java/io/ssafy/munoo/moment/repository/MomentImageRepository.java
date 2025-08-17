package io.ssafy.munoo.moment.repository;

import io.ssafy.munoo.moment.dto.MomentThumbNailResultDto;
import io.ssafy.munoo.moment.repository.entity.MomentImage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface MomentImageRepository extends JpaRepository<MomentImage, Long> {
    void deleteByMomentId(Long momentId);

    List<MomentImage> findAllByMomentId(Long momentId);

    @Query("""
                SELECT new io.ssafy.munoo.moment.dto.MomentThumbNailResultDto(i.id, i.imageUrl)
                FROM MomentImage i
                WHERE i.id in :ids
                AND i.imageUrl LIKE "thumb%"
            """)
    List<MomentThumbNailResultDto> findAllThumbnailByMomentId(List<Long> ids);
}
