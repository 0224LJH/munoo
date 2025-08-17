package io.ssafy.munoo.notification.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import io.ssafy.munoo.global.exception.ArgumentException;
import io.ssafy.munoo.notification.dto.NotificationDto;
import io.ssafy.munoo.notification.repository.NotificationRepository;
import io.ssafy.munoo.notification.repository.entity.Notification;
import io.ssafy.munoo.notification.repository.entity.NotificationType;
import io.ssafy.munoo.user.repository.entity.User;
import java.util.Collections;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)  // Mockito 지원
class NotificationServiceTest {

    @Mock
    private NotificationRepository notificationRepository;  // 모킹된 Repository

    @InjectMocks
    private NotificationService notificationService;  // 테스트 대상 Service

    @Test
    void getNotificationOfUser_Success_WithNotifications() {
        // Given: 모킹된 알림 목록
        Long userId = 1L;
        Notification mockNotification = Notification.builder()
                .type(NotificationType.FOLLOW)
                .actor(User.builder()
                        .id(1L)
                        .handle("test")
                        .build())
                .build();  // 실제 엔티티 속성 설정 (예: ID, 내용 등)
        mockNotification.setId(1L);  // 필요 시 더 설정
        List<Notification> mockNotifications = List.of(mockNotification);
        when(notificationRepository.findAllByReceiverId(userId)).thenReturn(mockNotifications);

        // When: 메서드 호출
        List<NotificationDto> result = notificationService.getNotificationOfUser(userId, 1L);

        // Then: 결과 검증
        assertThat(result).hasSize(1);
        assertEquals(1L, result.get(0).getId());  // DTO 변환 검증 (NotificationDto.of() 가정)
        verify(notificationRepository, times(1)).findAllByReceiverId(userId);  // Repository 호출 확인
    }

    @Test
    void getNotificationOfUser_Success_EmptyList() {
        // Given: 빈 목록 모킹
        Long userId = 1L;
        when(notificationRepository.findAllByReceiverId(userId)).thenReturn(Collections.emptyList());

        // When
        List<NotificationDto> result = notificationService.getNotificationOfUser(userId, 1L);

        // Then
        assertThat(result).isEmpty();
        verify(notificationRepository, times(1)).findAllByReceiverId(userId);
    }

    @Test
    void setAsRead_Success() {
        // Given: 입력 값
        Long userId = 1L;
        Long notificationId = 10L;

        // When: 메서드 호출 (void이므로 예외 없음 확인)
//        notificationService.setAsReadAfter(userId, notificationId);

        // Then: Repository 메서드 호출 확인
        verify(notificationRepository, times(1)).markAsReadByUserIdAndId(userId, notificationId);
    }

    @Test
    void removeNotificationOf_Success() {
        // Given: 입력 값
        Long notificationId = 1L;

        // When: 메서드 호출
        notificationService.removeNotificationOf(notificationId);

        // Then: Repository 메서드 호출 확인
        verify(notificationRepository, times(1)).deleteById(notificationId);
    }

    // 추가: 예외 케이스 (예: null 입력 시)
    @Test
    void getNotificationOfUser_Failure_NullUserId() {
        // When & Then: null 입력 시 예외 발생 (서비스 로직에 따라 조정)
        // 만약 서비스가 null을 처리하지 않으면 NPE가 발생할 수 있음 - 필요 시 서비스에 방어 로직 추가
        assertThatThrownBy(() -> notificationService.getNotificationOfUser(null, 1L))
                .isInstanceOf(ArgumentException.class);
    }
}
