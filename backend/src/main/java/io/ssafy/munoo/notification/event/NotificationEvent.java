package io.ssafy.munoo.notification.event;

import io.ssafy.munoo.notification.repository.entity.Notification;
import java.util.List;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class NotificationEvent {
    private final List<Notification> notifications;
}
