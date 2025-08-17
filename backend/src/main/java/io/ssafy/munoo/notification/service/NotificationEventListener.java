package io.ssafy.munoo.notification.service;

import io.ssafy.munoo.notification.event.NotificationEvent;
import io.ssafy.munoo.notification.repository.entity.Notification;
import io.ssafy.munoo.notification.repository.entity.NotificationType;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class NotificationEventListener {

    private final NotificationService notificationService;
    private final SseService sseService;

    @EventListener
    public void notificationEventListener(NotificationEvent notificationEvent) {
        List<Notification> notifications = notificationEvent.getNotifications();

        notificationService.saveNotifications(notifications);

        for (Notification item : notifications) {
            String eventMessage = createEventMessageFrom(item);
            sseService.sendToClient(item.getReceiver().getId(), "notification", eventMessage);
        }
    }

    private String createEventMessageFrom(Notification notification) {
        NotificationType type = notification.getType();
        String formatMessage = type.getTemplateString();

        return formatMessage.formatted(notification.getReceiver().getHandle());
    }
}
