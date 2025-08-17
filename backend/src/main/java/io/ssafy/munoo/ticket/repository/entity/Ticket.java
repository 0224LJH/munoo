package io.ssafy.munoo.ticket.repository.entity;

import io.ssafy.munoo.global.repository.entity.BaseTimeEntity;
import io.ssafy.munoo.program.repository.entity.Artist;
import io.ssafy.munoo.program.repository.entity.Program;
import io.ssafy.munoo.ticket.dto.CreateTicketRequestDto;
import io.ssafy.munoo.ticket.dto.UpdateTicketRequestDto;
import io.ssafy.munoo.user.repository.entity.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

@EqualsAndHashCode(callSuper = true)
@Entity
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "tickets")
public class Ticket extends BaseTimeEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "program_id")
    private Program program;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "artist_id")
    private Artist artist;

    @Enumerated(EnumType.STRING)
    @Column(name = "ticket_type")
    private TicketType ticketType;

    @Column(columnDefinition = "TEXT", nullable = true)
    private String review;

    private Boolean isHorizontal;

    @Column(name = "background_img")
    private String backgroundImageUrl;

    @Column(name = "background_color")
    private String backgroundColor;

    @Column(name = "text_color")
    private String textColor;

    @Column(name = "attendance_date")
    private LocalDateTime attendanceDate;

    @Column(name = "deleted_at", nullable = true)
    private LocalDateTime deletedAt;

    public static Ticket of(CreateTicketRequestDto request, User user, Program program, Artist artist) {
        Ticket createdTicket = new Ticket();

        createdTicket.setUser(user);
        createdTicket.setProgram(program);
        createdTicket.setArtist(artist);
        createdTicket.setTicketType(TicketType.valueOf(request.getTicketType().toUpperCase()));
        createdTicket.setReview(request.getReview());
        createdTicket.setIsHorizontal(request.getIsHorizontal());
        createdTicket.setBackgroundImageUrl(request.getBackgroundImageUrl());
        createdTicket.setBackgroundColor(request.getBackgroundColor());
        createdTicket.setTextColor(request.getTextColor());
        createdTicket.setAttendanceDate(request.getAttendanceDate());

        return createdTicket;
    }

    public void update(UpdateTicketRequestDto request, Artist artist) {
        this.ticketType = TicketType.valueOf(request.getTicketType().toUpperCase());
        this.backgroundColor = request.getBackgroundColor();
        this.textColor = request.getTextColor();
        this.isHorizontal = request.getIsHorizontal();
        this.review = request.getReview();
        this.artist = artist;
        this.backgroundImageUrl = request.getBackgroundImageUrl();
        this.attendanceDate = request.getAttendanceDate();
    }
}
