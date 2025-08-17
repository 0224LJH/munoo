package io.ssafy.munoo.ticket.controller;

import io.ssafy.munoo.security.dto.MunooUserDetails;
import io.ssafy.munoo.ticket.dto.CreateTicketRequestDto;
import io.ssafy.munoo.ticket.dto.TicketBodyDto;
import io.ssafy.munoo.ticket.dto.TicketDetailDto;
import io.ssafy.munoo.ticket.dto.TicketHeaderDto;
import io.ssafy.munoo.ticket.dto.UpdateTicketRequestDto;
import io.ssafy.munoo.ticket.service.TicketService;
import java.net.URI;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/ticket")
public class TicketController {
    private final TicketService ticketService;

    @GetMapping
    public ResponseEntity<List<TicketHeaderDto>> getTicketHeaders(@RequestParam Long userId) {
        return ResponseEntity.ok(ticketService.getTicketHeaders(userId));
    }

    @GetMapping("/latest")
    public ResponseEntity<List<TicketHeaderDto>> getLatestTicketHeaders(@RequestParam Long userId) {
        return ResponseEntity.ok(ticketService.getLatestTicketHeaders(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TicketBodyDto> getTicketBody(@PathVariable Long id) {
        return ResponseEntity.ok(ticketService.getTicketBody(id));
    }

    @GetMapping("/{id}/detail")
    public ResponseEntity<TicketDetailDto> getTicketDetailedInfo(@PathVariable Long id) {
        return ResponseEntity.ok(ticketService.getTicketStyle(id));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Void> createTicket(
            @AuthenticationPrincipal MunooUserDetails authUser,
            @RequestParam Long userId,
            @RequestPart("data") CreateTicketRequestDto request,
            @RequestPart(value = "file", required = false) MultipartFile profileImage) {

        ticketService.createTicket(request, userId, authUser.getUser().getId(), profileImage);

        return ResponseEntity.created(URI.create("")).build();
    }

    @PutMapping(path = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Void> updateTicket(
            @AuthenticationPrincipal MunooUserDetails authUser,
            @PathVariable Long id,
            @RequestPart("data") UpdateTicketRequestDto request,
            @RequestPart(value = "file", required = false) MultipartFile profileImage) {
        ticketService.updateTicket(id, request, authUser.getUser().getId(), profileImage);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTicket(
            @AuthenticationPrincipal MunooUserDetails authUser,
            @PathVariable Long id) {
        ticketService.deleteTicket(id, authUser.getUser().getId());
        return ResponseEntity.ok().build();
    }
}
