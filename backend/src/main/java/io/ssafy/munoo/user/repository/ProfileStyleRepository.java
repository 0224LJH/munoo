package io.ssafy.munoo.user.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import io.ssafy.munoo.user.repository.entity.ProfileStyle;

@Repository
public interface ProfileStyleRepository extends JpaRepository<ProfileStyle, Long> {
    ProfileStyle findByUserId(Long userId); 
}
