package io.ssafy.munoo.user.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import io.ssafy.munoo.user.repository.entity.ProfileItem;

@Repository
public interface ProfileItemRepository extends JpaRepository<ProfileItem, Long> {
    List<ProfileItem> findByUserId(Long userId);
}