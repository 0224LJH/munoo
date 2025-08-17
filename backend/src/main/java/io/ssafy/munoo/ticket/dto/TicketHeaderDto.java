package io.ssafy.munoo.ticket.dto;

import java.time.LocalDateTime;

import io.ssafy.munoo.ticket.repository.entity.TicketType;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TicketHeaderDto {
    private Long id;
    private TicketType ticketType;
    private String backgroundImageUrl;
    private String backgroundColor;
    private Boolean isHorizontal;
    private LocalDateTime attendanceDate;
}
