package io.ssafy.munoo.event.handler;

import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Component;

import io.ssafy.munoo.event.program.SubscribeProgramEvent;
import io.ssafy.munoo.program.repository.SubscribeRepository;
import io.ssafy.munoo.stamp.entity.ActionType;
import io.ssafy.munoo.stamp.entity.Stamp;
import io.ssafy.munoo.stamp.service.ProgramStampService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class ProgramEventHandler {

    private final SubscribeRepository subscribeRepository;
    private final ProgramStampService programStampService;

    @Transactional
    public void handleSubscribeProgramEvent(SubscribeProgramEvent event) {
        Long userId = event.getUserId();

        LocalDate today = LocalDate.now();
        LocalDate twoWeeksLater = today.minusDays(14);

        // 오늘 기준, 활성화 된 프로그램 개수 반환
        Integer activedProgramCount = subscribeRepository.countByUserIdAndProgramDateRange(userId, twoWeeksLater, today);

        programStampService.checkAchievements(userId, Stamp.findByActionType(ActionType.SUBSCRIBE_PROGRAM), activedProgramCount);
    }
}
