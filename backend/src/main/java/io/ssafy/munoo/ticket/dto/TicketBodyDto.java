package io.ssafy.munoo.ticket.dto;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
public class TicketBodyDto {
    private Long id;
    private String review;
    private String programName;
    private String artistName;
    private Long artistId;
    private Long programId;
    private String textColor;
    private LocalDateTime attendanceDate;

    public TicketBodyDto(Long id, String review, String programName, String artistName, Long artistId, Long programId, String textColor, LocalDateTime createdAt) {
        this.id = id;
        this.review = review;
        this.programName = programName;
        this.artistName = artistName;
        this.artistId = artistId;
        this.programId = programId;
        this.textColor = textColor;
        this.attendanceDate = createdAt;
    }
}
