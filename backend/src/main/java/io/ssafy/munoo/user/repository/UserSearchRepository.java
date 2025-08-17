package io.ssafy.munoo.user.repository;

import io.ssafy.munoo.user.dto.BriefProfileInfoDto;
import io.ssafy.munoo.user.repository.entity.User;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface UserSearchRepository extends JpaRepository<User, Long> {

    @Query("SELECT new io.ssafy.munoo.user.dto.BriefProfileInfoDto(u.id,u.username,u.handle,u.profileUrl)"
            + " FROM User u"
            + " WHERE u.handle LIKE CONCAT('%', :keyword, '%')"
            + " ORDER BY u.id ASC")
    public Page<BriefProfileInfoDto> searchHandleIncluding(String keyword, Pageable pageable);

    @Query("SELECT new io.ssafy.munoo.user.dto.BriefProfileInfoDto(u.id,u.username,u.handle,u.profileUrl)"
            + " FROM User u"
            + " WHERE u.handle LIKE CONCAT('%', :keyword, '%')"
            + " AND u.id NOT IN :ids"
            + " ORDER BY u.id ASC")
    public Page<BriefProfileInfoDto> searchHandleIncludingAndExcluding(String keyword, List<Long> ids,
                                                                       Pageable pageable);

    @Query("SELECT new io.ssafy.munoo.user.dto.BriefProfileInfoDto(u.id,u.username,u.handle,u.profileUrl)"
            + " FROM User u"
            + " WHERE u.username LIKE CONCAT('%', :keyword, '%')"
            + " ORDER BY u.id ASC")
    public Page<BriefProfileInfoDto> searchUsernameIncluding(String keyword, Pageable pageable);

    @Query("SELECT new io.ssafy.munoo.user.dto.BriefProfileInfoDto(u.id,u.username,u.handle,u.profileUrl)"
            + " FROM User u"
            + " WHERE u.handle LIKE CONCAT('%', :keyword, '%')"
            + " ORDER BY u.id ASC")
    public Page<BriefProfileInfoDto> searchHandleIncludingOfFollowing(String keyword, Long userId, Pageable pageable);
}
