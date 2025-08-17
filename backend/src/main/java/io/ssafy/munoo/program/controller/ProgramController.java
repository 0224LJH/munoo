package io.ssafy.munoo.program.controller;

import io.ssafy.munoo.program.dto.AnimatedPosterTargetDto;
import io.ssafy.munoo.program.dto.AnimatedPosterUploadRequestDto;
import io.ssafy.munoo.program.dto.ProgramDetailDto;

import io.ssafy.munoo.program.dto.ProgramSearchDto;
import io.ssafy.munoo.program.dto.ProgramSummaryDto;
import io.ssafy.munoo.program.service.ProgramService;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/program")
@RequiredArgsConstructor
public class ProgramController {

    private final ProgramService programService;

    //TODO: 만약 아무런 파라미터 없이 오면 이걸 통해 추천하는 프로그램을 보여줄지,
    // 따로 api를 만들지 결정해야할듯. 우선은 제외하고 만듦
    @GetMapping()
    public ResponseEntity<Page<ProgramSummaryDto>> getPrograms(@RequestParam(required = false) Long userId,
                                                               @RequestParam(required = false) Long groupId,
                                                               @RequestParam(required = false) Boolean onlyActive,
                                                               @RequestParam(defaultValue = "0") int page,
                                                               @RequestParam(defaultValue = "20") int size) {
        Page<ProgramSummaryDto> programs = programService.getPrograms(userId, groupId, onlyActive,page, size);
        return ResponseEntity.ok(programs);
    }

    @GetMapping("/{programId}")
    public ResponseEntity<ProgramDetailDto> getProgramDetail(@PathVariable Long programId) {
        ProgramDetailDto programDetail = programService.getProgramDetail(programId);
        return ResponseEntity.ok(programDetail);
    }

    @GetMapping("/search")
    public ResponseEntity<Page<ProgramSummaryDto>> searchPrograms(@RequestParam String keyword,
                                                                  @RequestParam(required = false) Boolean onlyActive,
                                                                  @RequestParam(defaultValue = "0") int page,
                                                                  @RequestParam(defaultValue = "20") int size) {
        Page<ProgramSummaryDto> programs = programService.searchPrograms(keyword,onlyActive,page, size);
        return ResponseEntity.ok(programs);
    }

    @GetMapping("/search/date")
    public ResponseEntity<List<ProgramSearchDto>> searchProgramsByDate(@RequestParam LocalDate startDate,
                                                                       @RequestParam LocalDate endDate){
        List<ProgramSearchDto> programs = programService.searchProgramsByDate(startDate,endDate);
        return ResponseEntity.ok(programs);
    }

    @PostMapping("/subscription/{programId}")
    public ResponseEntity<Void> subscribeProgram(@PathVariable Long programId, @RequestParam Long userId) {
        programService.subscribe(userId, programId);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @DeleteMapping("/subscription/{programId}")
    public ResponseEntity<Void> unsubscribeProgram(@PathVariable Long programId, @RequestParam Long userId) {
        programService.unsubscribe(userId, programId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/animated/targets")
    public ResponseEntity<List<AnimatedPosterTargetDto>> getAnimationTargets() {
        List<AnimatedPosterTargetDto> animatedPosterTargets =  programService.getAnimatedPosterTarget();
        return  ResponseEntity.ok(animatedPosterTargets);
    }

    @PostMapping("/animated/{programId}")
    public ResponseEntity<Void> uploadAnimatedPoster(@PathVariable Long programId, @RequestBody AnimatedPosterUploadRequestDto request) {
        programService.uploadAnimatedPoster(programId, request.getVideoData());
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping("/hot")
    public ResponseEntity<List<ProgramSummaryDto>> getHotPrograms() {
        List<ProgramSummaryDto> hotPrograms = programService.getHotPrograms();
        return ResponseEntity.ok(hotPrograms);
    }

    @GetMapping("/recommend/user/{userId}")
    public ResponseEntity<List<ProgramSummaryDto>> getRecommendedPrograms(@PathVariable Long userId) {
        List<ProgramSummaryDto> recommendedPrograms = programService.getRecommendedPrograms(userId);
        return ResponseEntity.ok(recommendedPrograms);
    }
}
