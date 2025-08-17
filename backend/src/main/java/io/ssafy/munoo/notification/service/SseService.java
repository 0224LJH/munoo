package io.ssafy.munoo.notification.service;

import io.ssafy.munoo.global.exception.ArgumentException;
import io.ssafy.munoo.notification.dto.UserNotificationSubscriptionInfoDto;
import io.ssafy.munoo.notification.repository.SseRepository;
import java.io.IOException;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@Slf4j
@Service
@RequiredArgsConstructor
public class SseService {

    private final SseRepository sseRepository;

    @Value("${sse.timeout:3600000}")
    private Long TIMEOUT;

    public SseEmitter subscribe(Long userId) {
        if (userId == null) {
            log.error("userId는 null일 수 없습니다.");
            throw ArgumentException.ofField("userId");
        }

        Optional<SseEmitter> previousConnection = sseRepository.findByUserId(userId);

        if (previousConnection.isPresent()) {
            sendToClient(userId, "connected", "기존 연결 정보를 재사용합니다.");
            return previousConnection.get();
        }

        //1시간
        SseEmitter emitter = new SseEmitter(TIMEOUT);

        UserNotificationSubscriptionInfoDto subscriptionInfo = UserNotificationSubscriptionInfoDto.builder()
                .userId(userId)
                .sseEmitter(emitter)
                .build();

        sseRepository.save(subscriptionInfo);

        emitter.onCompletion(() -> sseRepository.deleteByUserId(userId));
        emitter.onTimeout(() -> {
            emitter.complete();
            sseRepository.deleteByUserId(userId);
        });
        emitter.onError((throwable) -> {
            emitter.completeWithError(throwable);
            sseRepository.deleteByUserId(userId);
        });

        sendToClient(userId, "connected", "SSE 연결됨!");

        return emitter;
    }

    public void sendToClient(Long userId, String eventName, Object data) {
        sseRepository.findByUserId(userId).ifPresent(emitter -> {
            try {
                emitter.send(SseEmitter.event()
                        .name(eventName)
                        .data(data)
                        .build());
                log.debug("이벤트 전송 완료: userID: {} , eventName : {} , data: [masked]", userId, eventName);
            } catch (IOException e) {
                sseRepository.deleteByUserId(userId);
                log.error("이벤트 전송 중 IO 오류 발생: userID: {} , eventName : {} , data: {}", userId, eventName, data);
            } catch (Exception e) {
                sseRepository.deleteByUserId(userId);
                log.error("이벤트 전송 중 예기치 않은 오류: userID: {} , eventName : {}", userId, eventName, e);
            }
        });
    }

    public void unsubscribe(Long userId) {
        sseRepository.findByUserId(userId).ifPresent(emitter -> {
            emitter.complete(); // 명시적 종료
            sseRepository.deleteByUserId(userId);
        });
    }
}
