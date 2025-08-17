package io.ssafy.munoo.event.handler;

import org.springframework.stereotype.Component;

import io.ssafy.munoo.event.moment.CreateMomentEvent;
import io.ssafy.munoo.event.moment.GiveMomentLikeEvent;
import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.moment.repository.MomentLikeRepository;
import io.ssafy.munoo.moment.repository.MomentRepository;
import io.ssafy.munoo.moment.repository.entity.Moment;
import io.ssafy.munoo.stamp.entity.ActionType;
import io.ssafy.munoo.stamp.entity.Stamp;
import io.ssafy.munoo.stamp.enums.ProgramGroupType;
import io.ssafy.munoo.stamp.service.MomentStampService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class MomentEventHandler {

    private final MomentRepository momentRepository;
    private final MomentLikeRepository momentLikeRepository;
    private final MomentStampService momentStampService;    

    @Transactional
    public void handleCreateMomentEvent(CreateMomentEvent event) {
        Long userId = event.getUserId();
        
        Integer momentCount = momentRepository.countByUserId(userId);

        momentStampService.checkAchievements(userId, Stamp.findByActionType(ActionType.CREATE_MOMENT), momentCount);
    }

    @Transactional
    public void handleMomentLikeEvent(GiveMomentLikeEvent event) {
        Long userId = event.getUserId();

        Integer givedLikeCount = momentLikeRepository.countByMomentId(event.getMomentId());

        momentStampService.checkAchievements(userId, Stamp.findByActionType(ActionType.GIVE_MOMENT_LIKE), givedLikeCount);

        Moment moment = momentRepository.findById(event.getMomentId())
                .orElseThrow(ResourceNotFoundException::ofMoment);

        Integer gotLikeCount = moment.getLikeCount();

        momentStampService.checkAchievements(userId, Stamp.findByActionType(ActionType.GET_MOMENT_LIKE), gotLikeCount);
    }

    @Transactional
    public void handleGiveMomentLikeEvent(GiveMomentLikeEvent event) {
        handleMomentLikeEvent(event);
    }
}
