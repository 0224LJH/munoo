package io.ssafy.munoo.user.repository;

import io.ssafy.munoo.user.repository.entity.User;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    User findByEmail(String email);

    User findByHandle(String handle);

    @Query("select u.id from User u")
    List<Long> findAllUserId();
}
