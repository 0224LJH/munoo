package io.ssafy.munoo.user.repository;


import io.ssafy.munoo.user.dto.StandardProfileInfoDto;
import io.ssafy.munoo.user.repository.entity.Follow;
import io.ssafy.munoo.user.repository.entity.FollowId;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface FollowRepository extends JpaRepository<Follow, FollowId> {
    List<Follow> findByFollowerId(Long followerId);

    List<Follow> findByFolloweeId(Long followeeId);

    boolean existsByFollowerIdAndFolloweeId(Long followerId, Long followeeId);

    Integer countByFollowerId(Long followerId);

    Integer countByFolloweeId(Long followeeId);


    @Query("SELECT new io.ssafy.munoo.user.dto.StandardProfileInfoDto(u.id, u.username, u.handle, u.profileUrl, u.introduction) "
            + "FROM Follow f "
            + "LEFT JOIN User u "
            + "ON u.id = f.follower.id "
            + "WHERE f.followee.id = :userId")
    List<StandardProfileInfoDto> findInfoByFolloweeId(Long userId);

    @Query("SELECT new io.ssafy.munoo.user.dto.StandardProfileInfoDto(u.id, u.username, u.handle, u.profileUrl, u.introduction) "
            + "FROM Follow f "
            + "LEFT JOIN User u "
            + "ON u.id = f.followee.id "
            + "WHERE f.follower.id = :userId")
    List<StandardProfileInfoDto> findInfoByFollowerId(Long userId);

    @Query("SELECT f.follower.id FROM Follow f WHERE f.followee.id = :userId")
    List<Long> findFollowerIdListByFolloweeId(Long userId);

    @Query("SELECT f.followee.id FROM Follow f WHERE f.follower.id = :userId")
    List<Long> findFolloweeIdListByFollowerId(Long userId);
}
