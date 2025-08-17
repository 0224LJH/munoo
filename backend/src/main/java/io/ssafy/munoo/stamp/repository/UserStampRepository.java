package io.ssafy.munoo.stamp.repository;

import io.ssafy.munoo.stamp.entity.UserStamp;
import io.ssafy.munoo.stamp.entity.UserStampId;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface UserStampRepository extends JpaRepository<UserStamp, UserStampId> {
    @Query("SELECT us.userStampId.stampType FROM UserStamp us WHERE us.userStampId.userId = :userId")
    List<String> findStampTypesByUserId(@Param("userId") Long userId);

    Boolean existsByUserStampId(UserStampId userStampId);
    
    Boolean existsByUserStampId_UserIdAndUserStampId_StampType(Long userId, String stampType);
}