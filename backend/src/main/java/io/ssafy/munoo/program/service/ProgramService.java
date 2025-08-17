package io.ssafy.munoo.program.service;

import io.ssafy.munoo.event.publisher.MasterEventPublisher;
import io.ssafy.munoo.global.exception.ProgramException;
import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.image.config.ImageCategory;
import io.ssafy.munoo.image.service.ImageService;
import io.ssafy.munoo.program.dto.AnimatedPosterTargetDto;
import io.ssafy.munoo.program.dto.InformationImagesDto;
import io.ssafy.munoo.program.dto.ProgramArtistDto;
import io.ssafy.munoo.program.dto.ProgramDetailDto;
import io.ssafy.munoo.program.dto.ProgramDto;
import io.ssafy.munoo.program.dto.ProgramSearchDto;
import io.ssafy.munoo.program.dto.ProgramSummaryDto;
import io.ssafy.munoo.program.repository.InformationImageRepository;
import io.ssafy.munoo.program.repository.ProgramArtistRepository;
import io.ssafy.munoo.program.repository.ProgramRepository;
import io.ssafy.munoo.program.repository.SubscribeRepository;
import io.ssafy.munoo.program.repository.entity.InformationImage;
import io.ssafy.munoo.program.repository.entity.Program;
import io.ssafy.munoo.program.repository.entity.ProgramArtist;
import io.ssafy.munoo.program.repository.entity.Subscribe;
import io.ssafy.munoo.recommend.enums.ProgramScoreAction;
import io.ssafy.munoo.recommend.repository.ProgramRecommendRepository;
import io.ssafy.munoo.recommend.service.ProgramRankService;
import io.ssafy.munoo.user.repository.UserRepository;
import io.ssafy.munoo.user.repository.entity.User;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProgramService {

    private final ProgramRepository programRepository;
    private final SubscribeRepository subscribeRepository;
    private final ProgramArtistRepository programArtistRepository;
    private final InformationImageRepository informationImageRepository;
    private final ProgramRecommendRepository programRecommendRepository;
    private final UserRepository userRepository;
    private final MasterEventPublisher masterEventPublisher;
    private final ImageService imageService;
    private final ProgramRankService programRankService;

    @Transactional(readOnly = true)
    public Page<ProgramSummaryDto> getPrograms(Long userId, Long groupId, Boolean onlyActive, int page, int size) {

        Page<Program> programs;
        Pageable pageable = getPageable(page, size);
        // 파라미터 유무에 따라 다른 로직 실행
        if (onlyActive != null && onlyActive) {
            LocalDate cutOffDate = getCutOffDate();
            if (userId != null && groupId != null) {
                programs = programRepository.findActiveSubscribedProgramsByUserAndGroup(userId, groupId, cutOffDate,
                        pageable);
            } else if (userId != null) {
                programs = programRepository.findActiveSubscribedProgramsByUserId(userId, cutOffDate, pageable);
            } else if (groupId != null) {
                programs = programRepository.findActiveProgramsByProgramGroupId(groupId, cutOffDate, pageable);
            } else {
                programs = programRepository.findActivePrograms(cutOffDate, pageable);
            }

        } else {
            if (userId != null && groupId != null) {
                programs = programRepository.findSubscribedProgramsByUserAndGroup(userId, groupId, pageable);
            } else if (userId != null) {
                programs = programRepository.findSubscribedProgramsByUserId(userId, pageable);
            } else if (groupId != null) {
                programs = programRepository.findByProgramGroupId(groupId, pageable);
            } else {
                programs = programRepository.findAll(pageable);
            }
        }

        return programs.map(ProgramSummaryDto::of);
    }


    @Transactional(readOnly = true)
    public ProgramDetailDto getProgramDetail(Long programId) {
        Optional<Program> program = programRepository.findById(programId);

        if (program.isEmpty()) {
            return new ProgramDetailDto();
        }

        List<ProgramArtist> programArtists = programArtistRepository.findByProgram(program);
        List<InformationImage> infoImages = informationImageRepository.findByProgram(program);

        ProgramDto programDto = ProgramDto.of(program.get());
        List<ProgramArtistDto> artistDtos = programArtists.stream().map(ProgramArtistDto::of).toList();
        InformationImagesDto infoImagesDto = InformationImagesDto.of(infoImages);

        return ProgramDetailDto.of(programDto, artistDtos, infoImagesDto);
    }

    //TODO: 엘라스틱서치 도입시 로직 변경하기
    @Transactional(readOnly = true)
    public Page<ProgramSummaryDto> searchPrograms(String keyword, Boolean onlyActive, int page, int size) {

        Page<Program> programs;
        Pageable pageable = getPageable(page, size);
        if (onlyActive != null && onlyActive) {
            LocalDate cutOffDate = getCutOffDate();
            programs = programRepository.findActiveProgramByNameContaining(keyword, cutOffDate, pageable);
        } else {
            programs = programRepository.findProgramByNameContaining(keyword, pageable);
        }

        return programs.map(ProgramSummaryDto::of);
    }

    @Transactional(readOnly = true)
    public List<ProgramSummaryDto> getHotPrograms() {
        Pageable pageable = getPageable(0, 10);

        LocalDate twoWeeksLater = LocalDate.now().minusWeeks(2);

        List<Program> programList = programRepository.findHotPrograms(twoWeeksLater, pageable);

        List<ProgramSummaryDto> programSummaryDtoList = programList.stream().map(ProgramSummaryDto::of).toList();

        return programSummaryDtoList;
    }

    @Transactional(readOnly = true)
    public List<ProgramSummaryDto> getRecommendedPrograms(Long userId) {
        LocalDate twoWeeksLater = LocalDate.now().minusWeeks(2);
        List<Long> subscribedProgramIdList = subscribeRepository.findActivatedProgramIdListByUserId(userId,
                twoWeeksLater);

        Pageable pageable = getPageable(0, 10);

        // 너무 많은 데이터를 가진 테이블의 JOIN -> 수정 필요
        List<Long> top10ProgramIdList = programRecommendRepository.findTop10ProgramIdListByUserIdAndNotInSubscribedProgramIdList(
                userId, subscribedProgramIdList, twoWeeksLater, pageable);

        List<Program> programList = programRepository.findTop10ProgramIdListBySubscribedProgramIdList(
                top10ProgramIdList);

        List<ProgramSummaryDto> programSummaryDtoList = programList.stream().map(ProgramSummaryDto::of).toList();

        return programSummaryDtoList;
    }

    @Transactional()
    public void subscribe(Long userId, Long programId) {
        // JPA Reference 사용 (실제 조회 없이 프록시 객체 생성)
        if (subscribeRepository.existsByUser_IdAndProgram_Id(userId, programId)) {
            throw ProgramException.ofSubscribtion();
        }

        User user = userRepository.getReferenceById(userId);
        Program program = programRepository.getReferenceById(programId);

        Subscribe subscribe = Subscribe.builder()
                .user(user)
                .program(program)
                .build();

        subscribeRepository.save(subscribe);

        programRankService.updateProgramRankByProgramId(programId, ProgramScoreAction.SUBSCRIBE);

        masterEventPublisher.publishSubscribeProgramEvent(userId, programId);
    }

    @Transactional
    public void unsubscribe(Long userId, Long programId) {
        programRankService.updateProgramRankByProgramId(programId, ProgramScoreAction.UNSUBSCRIBE);

        subscribeRepository.deleteSubscribeByUser_IdAndProgram_Id(userId, programId);
    }

    private LocalDate getCutOffDate() {
        return LocalDate.now().plusDays(14);
    }

    private Pageable getPageable(int page, int size) {
        return PageRequest.of(page, size);
    }

    @Transactional(readOnly = true)
    public Program findById(Long programId) {
        return programRepository.findById(programId).orElseThrow(ResourceNotFoundException::ofProgram);
    }

    @Transactional(readOnly = true)
    public Integer getSubscribeCountForNextTwoWeeks(Long userId) {
        LocalDate today = LocalDate.now();
        LocalDate twoWeeksLater = LocalDate.now().plusWeeks(2);
        return subscribeRepository.countByUserIdAndProgramDateRange(userId, today, twoWeeksLater);
    }

    @Transactional
    public void uploadAnimatedPoster(Long programId, String videoData) {
        String fileName = imageService.saveAnimatedImage(videoData, ImageCategory.PROGRAM_ANIMATED);
        Program program = programRepository.findById(programId).orElseThrow(ResourceNotFoundException::ofProgram);
        program.setAnimatedPosterUrl(fileName);
    }

    @Transactional(readOnly = true)
    public List<AnimatedPosterTargetDto> getAnimatedPosterTarget() {
        // TODO: 타겟 뽑아오는 로직 넣기.
        Pageable pageable = getPageable(0, 10);

        LocalDate twoWeeksLater = LocalDate.now().minusWeeks(2);
        List<Program> recommendedPrograms = programRepository.findHotProgramsWithoutAnimation(twoWeeksLater, pageable);

        List<AnimatedPosterTargetDto> targets = new ArrayList<>();
        for (Program program : recommendedPrograms) {
            targets.add(AnimatedPosterTargetDto.builder()
                    .posterUrl(program.getPosterUrl())
                    .programId(program.getId())
                    .build());
        }
        return targets;
    }

    @Transactional(readOnly = true)
    public List<ProgramSearchDto> searchProgramsByDate(LocalDate startDate, LocalDate endDate) {
        List<Program> programs = programRepository.findByDateRange(startDate, endDate);

        return programs.stream().map(ProgramSearchDto::of).toList();
    }
}