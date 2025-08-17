package io.ssafy.munoo.ticket.repository;

import io.ssafy.munoo.ticket.dto.TicketBodyDto;
import io.ssafy.munoo.ticket.dto.TicketHeaderDto;
import io.ssafy.munoo.ticket.repository.entity.Ticket;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.domain.Pageable;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
        @Query("SELECT COUNT(t) FROM Ticket t WHERE t.user.id = :userId AND t.program.programGroup.id = :programGroupId")
        Integer countByUserIdAndProgramGroupId(Long userId, Long programGroupId);

        // UserId와 ProgramGroupId가 일치하면서 생성일자 >= searchDay 티켓 개수 세기 
        @Query("SELECT COUNT(t) FROM Ticket t WHERE t.user.id = :userId AND t.program.programGroup.id = :programGroupId AND t.createdAt >= :searchDay")
        Integer countByUserIdAndProgramGroupIdAndCreatedAtGreaterThanEqual(Long userId, Long programGroupId, LocalDateTime searchDay);

        @Query("SELECT COUNT(t) FROM Ticket t WHERE t.user.id = :userId AND t.program.id = :programId AND t.createdAt >= :searchDay")
        Integer countByUserIdAndProgramIdAndCreatedAtGreaterThanEqual(Long userId, Long programId, LocalDateTime searchDay);

        @Query("SELECT COUNT(t) FROM Ticket t WHERE t.user.id = :userId AND t.program.hall.id = :hallId")
        Integer countByUserIdAndHallId(Long userId, Long hallId);;


        @Query("SELECT COUNT(t) FROM Ticket t WHERE t.user.id = :userId AND t.createdAt >= :searchDay")
        Integer countByUserIdAndCreatedAtGreaterThanEqual(Long userId, LocalDateTime searchDay);

        @Query("SELECT new io.ssafy.munoo.ticket.dto.TicketHeaderDto(t.id, t.ticketType, t.backgroundImageUrl, t.backgroundColor, t.isHorizontal, t.attendanceDate) "
                + "FROM Ticket t "
                + "WHERE t.user.id = :userId "
                + "ORDER BY t.attendanceDate DESC")
        List<TicketHeaderDto> findTicketHeadersByUserId(Long userId);

        @Query(value = "SELECT new io.ssafy.munoo.ticket.dto.TicketHeaderDto(t.id, t.ticketType, t.backgroundImageUrl, t.backgroundColor, t.isHorizontal, t.attendanceDate) "
                + "FROM Ticket t "
                + "WHERE t.user.id = :userId "
                + "ORDER BY t.attendanceDate DESC "
                + "LIMIT 4", nativeQuery = false)
        List<TicketHeaderDto> findLatestTicketHeadersByUserId(Long userId);

        @Query("SELECT new io.ssafy.munoo.ticket.dto.TicketBodyDto(t.id, t.review, t.program.name, t.artist.name, t.artist.id, t.program.id, t.textColor, t.attendanceDate) "
                + "FROM Ticket t "
                + "WHERE t.id = :id")
        TicketBodyDto findTicketBodyById(Long id);
}