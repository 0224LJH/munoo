package io.ssafy.munoo.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserNotificationSubscriptionInfoDto {

    private Long userId;
    private SseEmitter sseEmitter;
}
