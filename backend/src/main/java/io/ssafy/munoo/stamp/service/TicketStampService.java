package io.ssafy.munoo.stamp.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import io.ssafy.munoo.stamp.entity.ActionType;
import io.ssafy.munoo.stamp.entity.Stamp;
import io.ssafy.munoo.stamp.entity.UserStamp;
import io.ssafy.munoo.stamp.entity.UserStampId;
import io.ssafy.munoo.stamp.repository.UserStampRepository;
import io.ssafy.munoo.ticket.repository.TicketRepository;
import io.ssafy.munoo.user.repository.entity.User;
import io.ssafy.munoo.user.service.UserService;

import lombok.RequiredArgsConstructor;

import java.time.LocalDate;
import java.time.Month;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TicketStampService implements StampService {
    
    private final UserStampRepository userStampRepository;
    private final TicketRepository ticketRepository;  
    private final StampNotifier stampNotifier;
    private final UserService userService;

    @Transactional
    public void checkAchievements(Long userId, List<Stamp> stamps, Integer count) {        
        for (Stamp stamp : stamps) {
            checkAchievement(userId, stamp, count);
        }
    }

    @Override
    @Transactional
    public void checkAchievement(Long userId, Stamp stamp, Integer count) {        
        UserStampId userStampId = new UserStampId(userId, stamp.name());
        Boolean isExist = userStampRepository.existsByUserStampId(userStampId);

        if(isExist){
            return;
        }

        if(stamp.getGoal() <= count){
            User user = userService.findById(userId);
            UserStamp userStamp = UserStamp.builder()
                    .userStampId(userStampId)
                    .user(user)
                    .build();

            userStampRepository.save(userStamp);

            stampNotifier.notifyStamp(userId, stamp);
        }
    }

    @Transactional
    public void checkSeasonalAchievements(Long userId, List<Stamp> stamps) {        
        for (Stamp stamp : stamps) {
            checkSeasonalAchievement(userId, stamp);
        }
    }

    @Transactional
    public void checkSeasonalAchievement(Long userId, Stamp stamp) {        
        UserStampId userStampId = new UserStampId(userId, stamp.name());
        Boolean isExist = userStampRepository.existsByUserStampId(userStampId);

        if(isExist){
            return;
        }

        // 현재 날짜 기준으로 봄, 여름, 가을, 겨울인지 판단
        Integer currentSeason = getCurrentSeason();

        if(stamp.getEventPeriod() == currentSeason){
            User user = userService.findById(userId);
            UserStamp userStamp = UserStamp.builder()
                    .userStampId(userStampId)
                    .user(user)
                    .build();

            userStampRepository.save(userStamp);
            stampNotifier.notifyStamp(userId, stamp);
        }
    }

    @Transactional
    public void checkReviewAchievements(Long userId, Integer reviewLength) {
        List<Stamp> stamps = Stamp.findByActionType(ActionType.CREATE_TICKET_REVIEW);
        
        for (Stamp stamp : stamps) {
            checkReviewAchievement(userId, stamp, reviewLength);
        }
    }

    @Transactional
    public void checkReviewAchievement(Long userId, Stamp stamp, Integer reviewLength) {        
        UserStampId userStampId = new UserStampId(userId, stamp.name());
        Boolean isExist = userStampRepository.existsByUserStampId(userStampId);

        if(isExist){
            return;
        }

        if(stamp == Stamp.AMAZING){
            if(reviewLength > 15){
                return;
            }

            User user = userService.findById(userId);
            UserStamp userStamp = UserStamp.builder()
                    .userStampId(userStampId)
                    .user(user)
                    .build();

            userStampRepository.save(userStamp);
            stampNotifier.notifyStamp(userId, stamp);
            return;
        }

        if(stamp.getGoal() <= reviewLength){
            User user = userService.findById(userId);
            UserStamp userStamp = UserStamp.builder()
                    .userStampId(userStampId)
                    .user(user)
                    .build();

            userStampRepository.save(userStamp);

            stampNotifier.notifyStamp(userId, stamp);
        }
    }

    private Integer getCurrentSeason() {
        Month currentMonth = LocalDate.now().getMonth();
        
        return switch (currentMonth) {
            case MARCH, APRIL, MAY -> 1; // 봄
            case JUNE, JULY, AUGUST -> 2; // 여름
            case SEPTEMBER, OCTOBER, NOVEMBER -> 3; // 가을
            case DECEMBER, JANUARY, FEBRUARY -> 4; // 겨울
        };
    }
}   
