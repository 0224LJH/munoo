package io.ssafy.munoo.notification.service;

import io.ssafy.munoo.global.exception.ArgumentException;
import io.ssafy.munoo.global.exception.NoAuthorityException;
import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.notification.dto.NotificationDto;
import io.ssafy.munoo.notification.dto.NotificationReadRequestDto;
import io.ssafy.munoo.notification.event.NotificationEvent;
import io.ssafy.munoo.notification.repository.NotificationRepository;
import io.ssafy.munoo.notification.repository.entity.Notification;
import io.ssafy.munoo.notification.repository.entity.NotificationType;
import io.ssafy.munoo.user.repository.entity.User;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    private final ApplicationEventPublisher eventPublisher;


    @Transactional(readOnly = true)
    public List<NotificationDto> getNotificationOfUser(Long userId, Long currentUserId) {
        if (userId == null || currentUserId == null) {
            throw ArgumentException.ofField("userId 또는 currentUserId");
        }

        if (!currentUserId.equals(userId)) {
            throw NoAuthorityException.forUser();
        }

        List<Notification> notifications = notificationRepository.findAllByReceiverId(userId);

        List<NotificationDto> notificationDtos = new ArrayList<>();

        for (Notification notification : notifications) {
            NotificationDto notificationDto = NotificationDto.of(notification);
            notificationDtos.add(notificationDto);
        }

        return notificationDtos;
    }


    @Transactional
    public void setAsRead(NotificationReadRequestDto dto, Long currentUserId) {
        if (dto.getNotificationId() == null || dto.getUserId() == null) {
            throw ArgumentException.ofField("userId 또는 minNotificationId");
        }

        if (dto.getUserId().equals(currentUserId)) {
            notificationRepository.markAsReadByUserIdAndId(dto.getUserId(), dto.getNotificationId());
        }
    }

    @Transactional
    public void removeNotificationOf(Long notificationId) {
        if (notificationId == null) {
            throw ArgumentException.ofField("notificationId");
        }
        if (!notificationRepository.existsById(notificationId)) {
            throw ResourceNotFoundException.ofNotification();
        }
        notificationRepository.deleteById(notificationId);

        log.debug("알림 {}을 삭제했습니다.", notificationId);
    }

    @Transactional
    public void saveNotifications(List<Notification> notifications) {

        for (Notification notification : notifications) {
            if (notification == null) {
                throw ArgumentException.ofField("알림 정보");
            }
        }
        List<Notification> saved = notificationRepository.saveAll(notifications);
        log.debug("알림 저장 완료: ID {}", saved.stream().map(Notification::getId).toList());
    }

    public void publishEvent(List<User> eventListener, User user, NotificationType notificationType) {

        List<Notification> notifications = new ArrayList<>();

        for (User item : eventListener) {

            Notification notification = Notification.builder()
                    .receiver(item)
                    .actor(user)
                    .type(NotificationType.COMMENT_LIKE)
                    .build();

            notifications.add(notification);
        }

        NotificationEvent notificationEvent = new NotificationEvent(notifications);

        eventPublisher.publishEvent(notificationEvent);
    }
}
