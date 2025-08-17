package io.ssafy.munoo.ticket.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CreateTicketRequestDto {
    private String ticketType;
    private String backgroundImageUrl;
    private String backgroundColor;
    private String textColor;
    private Boolean isHorizontal;
    private String review;
    private Long programId;
    private Long artistId;
    private LocalDateTime attendanceDate;
}
