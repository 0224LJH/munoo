package io.ssafy.munoo.stamp.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import io.ssafy.munoo.stamp.entity.Stamp;
import io.ssafy.munoo.stamp.entity.UserStamp;
import io.ssafy.munoo.stamp.entity.UserStampId;
import io.ssafy.munoo.user.repository.UserRepository;
import io.ssafy.munoo.stamp.repository.UserStampRepository;
import io.ssafy.munoo.program.repository.ProgramRepository;
import io.ssafy.munoo.comment.repository.CommentRepository;
import io.ssafy.munoo.user.repository.FollowRepository;
import io.ssafy.munoo.moment.repository.MomentRepository;
import io.ssafy.munoo.moment.repository.MomentLikeRepository;
import io.ssafy.munoo.ticket.repository.TicketRepository;
import io.ssafy.munoo.user.repository.entity.User;
import io.ssafy.munoo.user.service.UserService;

import lombok.RequiredArgsConstructor;

import java.time.LocalDate;
import java.time.Month;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MomentStampService implements StampService {
    
    private final UserRepository userRepository;
    private final UserStampRepository userStampRepository;
    private final MomentRepository momentRepository;
    private final MomentLikeRepository momentLikeRepository;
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
}   
