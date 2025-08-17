package io.ssafy.munoo.event.handler;

import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.regex.Pattern;

import org.springframework.stereotype.Component;

import io.ssafy.munoo.event.ticket.CreateTicketEvent;
import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.stamp.entity.ActionType;
import io.ssafy.munoo.stamp.entity.Stamp;
import io.ssafy.munoo.stamp.enums.ProgramGroupType;
import io.ssafy.munoo.stamp.service.TicketStampService;
import io.ssafy.munoo.ticket.repository.entity.Ticket;
import io.ssafy.munoo.ticket.repository.TicketRepository;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class TicketEventHandler {

    private final TicketRepository ticketRepository;
    private final TicketStampService ticketStampService;
    private final Pattern addressPattern = Pattern.compile(".*[읍면리]\\s.*");

    @Transactional
    public void handleCreateTicketEvent(CreateTicketEvent event) {
        Long userId = event.getUserId();
        Long ticketId = event.getTicketId();

        Ticket ticket = ticketRepository.findById(ticketId)
            .orElseThrow(ResourceNotFoundException::ofTicket);

        // 특정 프로그램타입의 티켓을 n회 이상 생성
        ProgramGroupType programGroupType = ticket.getProgram().getProgramGroup().getType();
        Long programGroupId = ticket.getProgram().getProgramGroup().getId();

        Integer ticketCount = ticketRepository.countByUserIdAndProgramGroupId(userId, programGroupId);

        ticketStampService.checkAchievements(userId, Stamp.findByActionTypeAndProgramGroupType(ActionType.CREATE_TICKET, programGroupType), ticketCount);

        // 특정 기간에 특정 프로그램타입의 티켓을 n회 이상 생성 - 누나 혹시 배우에요

        LocalDateTime beforeDateTime = LocalDate.now().minusDays(Stamp.ACTRESS_QUESTION.getEventPeriod()).atStartOfDay();
        ticketCount = ticketRepository.countByUserIdAndProgramGroupIdAndCreatedAtGreaterThanEqual(userId, programGroupId, beforeDateTime);
        ticketStampService.checkAchievement(userId, Stamp.ACTRESS_QUESTION, ticketCount);

        // 특정 기간에 한 프로그램을 다른 날짜에 n회 이상 생성 - 개근상

        beforeDateTime = LocalDate.now().minusDays(Stamp.PERFACT_ATTENDANCE.getEventPeriod()).atStartOfDay();
        ticketCount = ticketRepository.countByUserIdAndProgramIdAndCreatedAtGreaterThanEqual(userId, ticket.getProgram().getId(), beforeDateTime);
        ticketStampService.checkAchievement(userId, Stamp.PERFACT_ATTENDANCE, ticketCount);

        // 특정 공연장에 티켓 생성 n회 이상 = 회귀본능

        Long hallId = ticket.getProgram().getHall().getId();
        ticketCount = ticketRepository.countByUserIdAndHallId(userId, hallId);
        ticketStampService.checkAchievement(userId, Stamp.HOMING_INSTINCT, ticketCount);

        // 읍면리 인지?
        if (isRuralAddress(ticket.getProgram().getHall().getAddress())) {
            ticketStampService.checkAchievement(userId, Stamp.OVER_THE_MOUNTAIN_AND_WATER, 1);
        }

        // 특정 기간동안 티켓 생성 n회 이상 - 달이 차오른다 가자
        beforeDateTime = LocalDate.now().minusDays(Stamp.MOON_RISING.getEventPeriod()).atStartOfDay();
        ticketCount = ticketRepository.countByUserIdAndProgramGroupIdAndCreatedAtGreaterThanEqual(userId, programGroupId, beforeDateTime);
        ticketStampService.checkAchievement(userId, Stamp.MOON_RISING, ticketCount);

        // 특정 계절에 티켓 생성 n회 이상
        ticketStampService.checkSeasonalAchievements(userId, Stamp.findByActionType(ActionType.CREATE_TICKET_SEASON));

        // 티켓 리뷰 글자 수로 판단
        ticketStampService.checkReviewAchievements(userId, ticket.getReview() != null ? ticket.getReview().length() : 0);
    }

    private boolean isRuralAddress(String address) {
        if (address == null || address.trim().isEmpty()) {
            return false;
        }
        
        return addressPattern.matcher(address).matches();
    }
}
