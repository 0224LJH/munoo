package io.ssafy.munoo.ticket.service;

import io.ssafy.munoo.event.publisher.MasterEventPublisher;
import io.ssafy.munoo.global.exception.NoAuthorityException;
import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.image.config.ImageCategory;
import io.ssafy.munoo.image.service.ImageService;
import io.ssafy.munoo.program.repository.ProgramRepository;
import io.ssafy.munoo.program.repository.entity.Artist;
import io.ssafy.munoo.program.repository.entity.Program;
import io.ssafy.munoo.program.service.ArtistService;
import io.ssafy.munoo.program.service.ProgramService;
import io.ssafy.munoo.recommend.enums.ProgramScoreAction;
import io.ssafy.munoo.ticket.dto.CreateTicketRequestDto;
import io.ssafy.munoo.ticket.dto.TicketBodyDto;
import io.ssafy.munoo.ticket.dto.TicketDetailDto;
import io.ssafy.munoo.ticket.dto.TicketHeaderDto;
import io.ssafy.munoo.ticket.dto.UpdateTicketRequestDto;
import io.ssafy.munoo.ticket.repository.TicketRepository;
import io.ssafy.munoo.ticket.repository.entity.Ticket;
import io.ssafy.munoo.user.repository.entity.User;
import io.ssafy.munoo.user.service.UserService;
import jakarta.transaction.Transactional;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class TicketService {
    private final TicketRepository ticketRepository;
    private final ProgramRepository programRepository;

    private final UserService userService;
    private final ProgramService programService;
    private final ArtistService artistService;
    private final MasterEventPublisher masterEventPublisher;
    private final ImageService imageService;

    public List<TicketHeaderDto> getTicketHeaders(Long requestUserId) {
        return ticketRepository.findTicketHeadersByUserId(requestUserId);
    }

    public List<TicketHeaderDto> getLatestTicketHeaders(Long requestUserId) {
        return ticketRepository.findLatestTicketHeadersByUserId(requestUserId);
    }

    public TicketBodyDto getTicketBody(Long ticketId) {
        TicketBodyDto ticketBodyDto = ticketRepository.findTicketBodyById(ticketId);

        if (ticketBodyDto == null) {
            throw ResourceNotFoundException.ofTicket();
        }

        return ticketBodyDto;
    }

    @Transactional
    public void createTicket(CreateTicketRequestDto request, Long userId, Long currentUserId,
                             MultipartFile image) {
        if (!userId.equals(currentUserId)) {
            throw NoAuthorityException.forUser();
        }

        if (image != null) {
            String ticketImageUrl = imageService.saveMultipartFile(image, ImageCategory.TICKET);
            request.setBackgroundImageUrl(ticketImageUrl);
        }

        User user = userService.findById(userId);
        Program program = programService.findById(request.getProgramId());
        Artist artist = artistService.findById(request.getArtistId());

        Ticket createdTicket = Ticket.of(request, user, program, artist);

        ticketRepository.save(createdTicket);

        program.setRankPoint(program.getRankPoint() + ProgramScoreAction.CREATE_TICKET.getPoint());
        programRepository.save(program);

        masterEventPublisher.publishCreateTicketEvent(userId, createdTicket.getId());
    }

    @Transactional
    public void updateTicket(Long id, UpdateTicketRequestDto request, Long currentUserId, MultipartFile image) {
        Ticket ticket = findTicketById(id);

        if (!ticket.getUser().getId().equals(currentUserId)) {
            throw NoAuthorityException.forTicket();
        }

        if (image != null) {
            String ticketImageUrl = imageService.saveMultipartFile(image, ImageCategory.TICKET);
            request.setBackgroundImageUrl(ticketImageUrl);
        }

        Artist artist = artistService.findById(request.getArtistId());

        ticket.update(request, artist);

        ticketRepository.save(ticket);
    }

    @Transactional
    public void deleteTicket(Long id, Long currentUserId) {
        Ticket ticket = findTicketById(id);

        if (!ticket.getUser().getId().equals(currentUserId)) {
            throw NoAuthorityException.forTicket();
        }

        Long programId = ticket.getProgram().getId();
        Program program = programRepository.findById(programId).orElseThrow(ResourceNotFoundException::ofProgram);
        program.setRankPoint(program.getRankPoint() + ProgramScoreAction.DELETE_TICKET.getPoint());
        programRepository.save(program);

        ticketRepository.delete(ticket);
    }

    public TicketDetailDto getTicketStyle(Long id) {
        Ticket ticket = findTicketById(id);
        return TicketDetailDto.of(ticket);
    }

    private Ticket findTicketById(Long id) {
        return ticketRepository.findById(id).orElseThrow(ResourceNotFoundException::ofTicket);
    }
}
