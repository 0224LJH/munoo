package io.ssafy.munoo.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class NotificationReadRequestDto {
    private Long notificationId;
    private Long userId;
}
