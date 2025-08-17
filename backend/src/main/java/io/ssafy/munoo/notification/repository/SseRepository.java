package io.ssafy.munoo.notification.repository;

import io.ssafy.munoo.notification.dto.UserNotificationSubscriptionInfoDto;
import java.util.Optional;
import org.springframework.stereotype.Repository;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@Repository
public interface SseRepository {
    void deleteByUserId(Long userId);

    void save(UserNotificationSubscriptionInfoDto subscriptionInfo);

    Optional<SseEmitter> findByUserId(Long userId);

    boolean existsByUserId(Long userId);
}
