package io.ssafy.munoo.ticket.dto;

import io.ssafy.munoo.ticket.repository.entity.Ticket;
import io.ssafy.munoo.ticket.repository.entity.TicketType;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.transaction.annotation.Transactional;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TicketDetailDto {

    private Long id;
    private Long programId;
    private TicketType ticketType;
    private String backgroundImageUrl;
    private String backgroundColor;
    private String textColor;
    private boolean isHorizontal;
    private String review;
    private LocalDateTime attendanceDate;

    @Transactional
    public static TicketDetailDto of(Ticket ticket) {
        return TicketDetailDto.builder()
                .id(ticket.getId())
                .programId(ticket.getProgram().getId())
                .ticketType(ticket.getTicketType())
                .backgroundImageUrl(ticket.getBackgroundImageUrl())
                .backgroundColor(ticket.getBackgroundColor())
                .textColor(ticket.getTextColor())
                .isHorizontal(ticket.getIsHorizontal())
                .review(ticket.getReview())
                .attendanceDate(ticket.getAttendanceDate())
                .build();
    }
}
