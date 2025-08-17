package io.ssafy.munoo.moment.controller;

import io.ssafy.munoo.moment.dto.BriefMomentInfoDto;
import io.ssafy.munoo.moment.dto.MomentGenerationRequestDto;
import io.ssafy.munoo.moment.dto.MomentInfoDto;
import io.ssafy.munoo.moment.dto.MomentUpdateRequestDto;
import io.ssafy.munoo.moment.service.MomentSearchService;
import io.ssafy.munoo.moment.service.MomentService;
import io.ssafy.munoo.security.dto.MunooUserDetails;
import java.net.URI;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/moments")
public class MomentController {

    private final MomentService momentService;
    private final MomentSearchService momentSearchService;

    @PostMapping
    public ResponseEntity<?> addMoment(@AuthenticationPrincipal MunooUserDetails user,
                                       @RequestPart("data") MomentGenerationRequestDto requestDto,
                                       @RequestPart(value = "file", required = false) List<MultipartFile> momentImages) {

        momentService.addMoment(user, requestDto, momentImages);
        return ResponseEntity.created(URI.create("")).build();
    }

    @GetMapping("/refresh")
    public ResponseEntity<?> refreshElastic() {
        momentService.refreshElastic();
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{momentId}")
    public ResponseEntity<?> editMoment(@AuthenticationPrincipal MunooUserDetails user,
                                        @PathVariable("momentId") Long momentId,
                                        MomentUpdateRequestDto requestDto) {
        momentService.editMoment(user, momentId, requestDto);

        return ResponseEntity.ok(null);
    }

    @DeleteMapping("/{momentId}")
    public ResponseEntity<?> deleteMoment(@AuthenticationPrincipal MunooUserDetails user,
                                          @PathVariable("momentId") Long momentId) {
        momentService.deleteMoment(user, momentId);

        return ResponseEntity.ok(null);
    }

    @GetMapping
    public ResponseEntity<?> getAllMomentOf(@RequestParam("userId") Long userId,
                                            @AuthenticationPrincipal MunooUserDetails currentUser) {
        List<MomentInfoDto> infoDtos = momentService.findAllOfUser(userId, currentUser.getUser().getId());

        return ResponseEntity.ok(infoDtos);
    }

    @GetMapping("/{momentId}")
    public ResponseEntity<?> getMoment(@AuthenticationPrincipal MunooUserDetails user,
                                       @RequestParam("userId") Long userId,
                                       @PathVariable("momentId") Long momentId) {
        MomentInfoDto info = momentService.getMomentInfo(user, userId, momentId);
        return ResponseEntity.ok(info);
    }

    @GetMapping("/search")
    public ResponseEntity<?> searchMoment(@RequestParam String keyword) {
        List<BriefMomentInfoDto> result = momentSearchService.searchMomentIncluding(keyword);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/{momentId}/like/{userId}")
    public ResponseEntity<?> likeMoment(@AuthenticationPrincipal MunooUserDetails user,
                                        @PathVariable("momentId") Long momentId,
                                        @PathVariable("userId") Long userId) {
        momentService.addMomentLike(user, momentId, userId);

        return ResponseEntity.ok(null);
    }

    @DeleteMapping("/{momentId}/like/{userId}")
    public ResponseEntity<?> unlikeMoment(@AuthenticationPrincipal MunooUserDetails user,
                                          @PathVariable("momentId") Long momentId,
                                          @PathVariable("userId") Long userId) {
        momentService.deleteMomentLike(user, momentId, userId);

        return ResponseEntity.ok(null);
    }
}
