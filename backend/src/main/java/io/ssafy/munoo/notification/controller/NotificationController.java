package io.ssafy.munoo.notification.controller;

import io.ssafy.munoo.notification.dto.NotificationDto;
import io.ssafy.munoo.notification.dto.NotificationReadRequestDto;
import io.ssafy.munoo.notification.service.NotificationService;
import io.ssafy.munoo.notification.service.SseService;
import io.ssafy.munoo.security.dto.MunooUserDetails;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/notification")
public class NotificationController {

    private final NotificationService notificationService;

    private final SseService sseService;

    @GetMapping
    public ResponseEntity<?> getNotifications(@RequestParam Long userId,
                                              @AuthenticationPrincipal MunooUserDetails user) {
        List<NotificationDto> notifications = notificationService.getNotificationOfUser(userId, user.getUser().getId());
        return ResponseEntity.ok(notifications);
    }

    @PatchMapping
    public ResponseEntity<?> readNotification(@RequestBody NotificationReadRequestDto notificationReadRequestDto,
                                              @AuthenticationPrincipal MunooUserDetails user) {
        notificationService.setAsRead(notificationReadRequestDto, user.getUser().getId());
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{notificationId}")
    public ResponseEntity<?> removeNotification(@PathVariable Long notificationId) {
        notificationService.removeNotificationOf(notificationId);
        return ResponseEntity.ok().build();
    }

    @GetMapping(value = "/subscribe/{userId}", produces = "text/event-stream")
    public ResponseEntity<?> subscribeUserNotification(@PathVariable Long userId) {
        return ResponseEntity.ok(sseService.subscribe(userId));
    }

    @DeleteMapping(value = "/unsubscribe/{userId}")
    public ResponseEntity<?> unsubscribeUserNotification(@PathVariable Long userId) {
        sseService.unsubscribe(userId);
        return ResponseEntity.ok().build();
    }
}
