package io.ssafy.munoo.stamp.service;

import org.springframework.stereotype.Component;

import io.ssafy.munoo.notification.service.SseService;
import io.ssafy.munoo.stamp.dto.StampDto;
import io.ssafy.munoo.stamp.entity.Stamp;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class StampNotifier {
    private final SseService sseService;

    public void notifyStamp(Long userId, Stamp stamp) {
        StampDto stampDto = new StampDto(stamp.getId(), stamp.getName(), stamp.getIntroduction());
        sseService.sendToClient(userId, "achievement", stampDto);
    }
}
