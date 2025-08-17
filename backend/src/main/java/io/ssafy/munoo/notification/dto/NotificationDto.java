package io.ssafy.munoo.notification.dto;

import io.ssafy.munoo.notification.repository.entity.Notification;
import io.ssafy.munoo.notification.repository.entity.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationDto {

    private Long id;
    private String message;
    private boolean isRead;


    public static NotificationDto of(Notification notification) {
        NotificationDto notificationDto = new NotificationDto();

        notificationDto.setId(notification.getId());
        notificationDto.setRead(notification.isRead());

        NotificationType type = notification.getType();

        String formatString = type.getTemplateString();
        String message = String.format(formatString, notification.getActor().getHandle());

        notificationDto.setMessage(message);
        return notificationDto;
    }
}
