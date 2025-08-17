package io.ssafy.munoo.stamp.service;

import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.notification.service.SseService;
import io.ssafy.munoo.program.repository.ProgramRepository;
import io.ssafy.munoo.comment.repository.CommentRepository;
import io.ssafy.munoo.ticket.repository.TicketRepository;
import io.ssafy.munoo.stamp.dto.StampDto;
import io.ssafy.munoo.stamp.entity.ActionType;
import io.ssafy.munoo.stamp.entity.Stamp;
import io.ssafy.munoo.stamp.entity.UserStamp;
import io.ssafy.munoo.stamp.entity.UserStampId;
import io.ssafy.munoo.stamp.repository.UserStampRepository;
import io.ssafy.munoo.user.repository.FollowRepository;
import io.ssafy.munoo.moment.repository.MomentRepository;
import io.ssafy.munoo.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Month;
import java.util.List;

public interface StampService {
    void checkAchievement(Long userId, Stamp stamp, Integer count); 
}