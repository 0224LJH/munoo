package io.ssafy.munoo.notification.repository;

import io.ssafy.munoo.notification.dto.UserNotificationSubscriptionInfoDto;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Repository;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@Repository
public class SseRepositoryImpl implements SseRepository {

    private final Map<Long, SseEmitter> inMemorySseDatabase = new ConcurrentHashMap<>();

    @Override
    public void deleteByUserId(Long userId) {
        inMemorySseDatabase.remove(userId);
    }

    @Override
    public void save(UserNotificationSubscriptionInfoDto subscriptionInfo) {
        inMemorySseDatabase.put(subscriptionInfo.getUserId(), subscriptionInfo.getSseEmitter());
    }

    @Override
    public Optional<SseEmitter> findByUserId(Long userId) {
        SseEmitter sseEmitter = inMemorySseDatabase.get(userId);

        return Optional.ofNullable(sseEmitter);
    }

    @Override
    public boolean existsByUserId(Long userId) {
        return inMemorySseDatabase.containsKey(userId);
    }
}
