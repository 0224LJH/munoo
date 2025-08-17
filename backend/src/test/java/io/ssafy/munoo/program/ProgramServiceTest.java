package io.ssafy.munoo.program;

import io.ssafy.munoo.program.dto.ProgramDetailDto;
import io.ssafy.munoo.program.dto.ProgramSummaryDto;
import io.ssafy.munoo.program.repository.InformationImageRepository;
import io.ssafy.munoo.program.repository.ProgramArtistRepository;
import io.ssafy.munoo.program.repository.ProgramRepository;
import io.ssafy.munoo.program.repository.SubscribeRepository;
import io.ssafy.munoo.program.repository.entity.Artist;
import io.ssafy.munoo.program.repository.entity.InformationImage;
import io.ssafy.munoo.program.repository.entity.Program;
import io.ssafy.munoo.program.repository.entity.ProgramArtist;
import io.ssafy.munoo.program.repository.entity.ProgramArtistId;
import io.ssafy.munoo.program.repository.entity.ProgramGroup;
import io.ssafy.munoo.program.repository.entity.Subscribe;
import io.ssafy.munoo.program.service.ProgramService;
import io.ssafy.munoo.user.repository.UserRepository;
import io.ssafy.munoo.user.repository.entity.User;
import io.ssafy.munoo.hall.repository.entity.Hall;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.mockito.BDDMockito.willDoNothing;
import static org.mockito.Mockito.never;

@ExtendWith(MockitoExtension.class)
public class ProgramServiceTest {

    @Mock
    private ProgramRepository programRepository;

    @Mock
    private SubscribeRepository subscribeRepository;

    @Mock
    private ProgramArtistRepository programArtistRepository;

    @Mock
    private InformationImageRepository informationImageRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private ProgramService programService;

    @Test
    @DisplayName("모든 프로그램 조회 - 활성화 필터 없음")
    void getPrograms_AllPrograms_WithoutActiveFilter() {
        // given
        int page = 0;
        int size = 20;
        Pageable pageable = PageRequest.of(page, size);

        List<Program> mockPrograms = createMockPrograms();
        Page<Program> mockPage = new PageImpl<>(mockPrograms, pageable, mockPrograms.size());

        given(programRepository.findAll(pageable)).willReturn(mockPage);

        // when
        Page<ProgramSummaryDto> result = programService.getPrograms(null, null, false, page, size);

        // then
        assertThat(result).isNotNull();
        assertThat(result.getContent()).hasSize(2);
        assertThat(result.getContent().get(0).getName()).isEqualTo("햄릿");
        assertThat(result.getContent().get(1).getName()).isEqualTo("로미오와 줄리엣");
        then(programRepository).should().findAll(pageable);
    }

    @Test
    @DisplayName("활성 프로그램만 조회")
    void getPrograms_ActiveProgramsOnly() {
        // given
        int page = 0;
        int size = 20;
        Pageable pageable = PageRequest.of(page, size);
        LocalDate cutOffDate = LocalDate.now().plusDays(14);

        List<Program> mockPrograms = createMockPrograms();
        Page<Program> mockPage = new PageImpl<>(mockPrograms, pageable, mockPrograms.size());

        given(programRepository.findActivePrograms(eq(cutOffDate), eq(pageable))).willReturn(mockPage);

        // when
        Page<ProgramSummaryDto> result = programService.getPrograms(null, null, true, page, size);

        // then
        assertThat(result).isNotNull();
        assertThat(result.getContent()).hasSize(2);
        then(programRepository).should().findActivePrograms(eq(cutOffDate), eq(pageable));
    }

    @Test
    @DisplayName("특정 그룹의 프로그램 조회")
    void getPrograms_ByGroupId() {
        // given
        Long groupId = 1L;
        int page = 0;
        int size = 20;
        Pageable pageable = PageRequest.of(page, size);

        List<Program> mockPrograms = createMockPrograms();
        Page<Program> mockPage = new PageImpl<>(mockPrograms, pageable, mockPrograms.size());

        given(programRepository.findByProgramGroupId(groupId, pageable)).willReturn(mockPage);

        // when
        Page<ProgramSummaryDto> result = programService.getPrograms(null, groupId, false, page, size);

        // then
        assertThat(result).isNotNull();
        assertThat(result.getContent()).hasSize(2);
        then(programRepository).should().findByProgramGroupId(groupId, pageable);
    }

    @Test
    @DisplayName("특정 사용자가 구독한 프로그램 조회")
    void getPrograms_ByUserId() {
        // given
        Long userId = 1L;
        int page = 0;
        int size = 20;
        Pageable pageable = PageRequest.of(page, size);

        List<Program> mockPrograms = createMockPrograms();
        Page<Program> mockPage = new PageImpl<>(mockPrograms, pageable, mockPrograms.size());

        given(programRepository.findSubscribedProgramsByUserId(userId, pageable)).willReturn(mockPage);

        // when
        Page<ProgramSummaryDto> result = programService.getPrograms(userId, null, false, page, size);

        // then
        assertThat(result).isNotNull();
        assertThat(result.getContent()).hasSize(2);
        then(programRepository).should().findSubscribedProgramsByUserId(userId, pageable);
    }

    @Test
    @DisplayName("사용자와 그룹 조건으로 구독한 활성 프로그램 조회")
    void getPrograms_ByUserIdAndGroupId_ActiveOnly() {
        // given
        Long userId = 1L;
        Long groupId = 1L;
        int page = 0;
        int size = 20;
        Pageable pageable = PageRequest.of(page, size);
        LocalDate cutOffDate = LocalDate.now().plusDays(14);

        List<Program> mockPrograms = createMockPrograms();
        Page<Program> mockPage = new PageImpl<>(mockPrograms, pageable, mockPrograms.size());

        given(programRepository.findActiveSubscribedProgramsByUserAndGroup(
                eq(userId), eq(groupId), eq(cutOffDate), eq(pageable))).willReturn(mockPage);

        // when
        Page<ProgramSummaryDto> result = programService.getPrograms(userId, groupId, true, page, size);

        // then
        assertThat(result).isNotNull();
        assertThat(result.getContent()).hasSize(2);
        then(programRepository).should().findActiveSubscribedProgramsByUserAndGroup(
                eq(userId), eq(groupId), eq(cutOffDate), eq(pageable));
    }

    @Test
    @DisplayName("프로그램 상세 조회 성공")
    void getProgramDetail_Success() {
        // given
        Long programId = 1L;
        Program mockProgram = createMockProgram("햄릿", 1L);
        List<ProgramArtist> mockProgramArtists = createMockProgramArtists(mockProgram);
        List<InformationImage> mockInfoImages = createMockInformationImages(mockProgram);

        given(programRepository.findById(programId)).willReturn(Optional.of(mockProgram));
        given(programArtistRepository.findByProgram(Optional.of(mockProgram))).willReturn(mockProgramArtists);
        given(informationImageRepository.findByProgram(Optional.of(mockProgram))).willReturn(mockInfoImages);

        // when
        ProgramDetailDto result = programService.getProgramDetail(programId);

        // then
        assertThat(result).isNotNull();
        assertThat(result.getProgramDto()).isNotNull();
        assertThat(result.getProgramDto().getName()).isEqualTo("햄릿");
        assertThat(result.getProgramDto().getProgramGroupId()).isEqualTo(1L);
        assertThat(result.getProgramDto().getProgramGroupName()).isEqualTo("연극");
        assertThat(result.getArtists()).isNotNull();
        assertThat(result.getArtists()).hasSize(2);
        assertThat(result.getInfoImages()).isNotNull();
        assertThat(result.getInfoImages().getImageUrls()).hasSize(2);

        then(programRepository).should().findById(programId);
        then(programArtistRepository).should().findByProgram(Optional.of(mockProgram));
        then(informationImageRepository).should().findByProgram(Optional.of(mockProgram));
    }

    @Test
    @DisplayName("프로그램 상세 조회 실패 - 존재하지 않는 프로그램")
    void getProgramDetail_NotFound() {
        // given
        Long programId = 999L;

        given(programRepository.findById(programId)).willReturn(Optional.empty());

        // when
        ProgramDetailDto result = programService.getProgramDetail(programId);

        // then
        assertThat(result).isNotNull(); // 빈 ProgramDetailDto 객체 반환
        assertThat(result.getProgramDto()).isNull();
        assertThat(result.getArtists()).isNull();
        assertThat(result.getInfoImages()).isNull();

        then(programRepository).should().findById(programId);
        then(programArtistRepository).should(never()).findByProgram(any());
        then(informationImageRepository).should(never()).findByProgram(any());
    }

    @Test
    @DisplayName("프로그램 검색 - 활성화 필터 없음")
    void searchPrograms_WithoutActiveFilter() {
        // given
        String keyword = "햄릿";
        int page = 0;
        int size = 20;
        Pageable pageable = PageRequest.of(page, size);

        List<Program> mockPrograms = createMockPrograms();
        Page<Program> mockPage = new PageImpl<>(mockPrograms, pageable, mockPrograms.size());

        given(programRepository.findProgramByNameContaining(keyword, pageable)).willReturn(mockPage);

        // when
        Page<ProgramSummaryDto> result = programService.searchPrograms(keyword, false, page, size);

        // then
        assertThat(result).isNotNull();
        assertThat(result.getContent()).hasSize(2);
        then(programRepository).should().findProgramByNameContaining(keyword, pageable);
    }

    @Test
    @DisplayName("프로그램 검색 - 활성 프로그램만")
    void searchPrograms_ActiveOnly() {
        // given
        String keyword = "햄릿";
        int page = 0;
        int size = 20;
        Pageable pageable = PageRequest.of(page, size);
        LocalDate cutOffDate = LocalDate.now().plusDays(14);

        List<Program> mockPrograms = createMockPrograms();
        Page<Program> mockPage = new PageImpl<>(mockPrograms, pageable, mockPrograms.size());

        given(programRepository.findActiveProgramByNameContaining(keyword, cutOffDate, pageable))
                .willReturn(mockPage);

        // when
        Page<ProgramSummaryDto> result = programService.searchPrograms(keyword, true, page, size);

        // then
        assertThat(result).isNotNull();
        assertThat(result.getContent()).hasSize(2);
        then(programRepository).should().findActiveProgramByNameContaining(keyword, cutOffDate, pageable);
    }

    @Test
    @DisplayName("프로그램 구독 성공")
    void subscribe_Success() {
        // given
        Long userId = 1L;
        Long programId = 1L;

        User mockUser = User.builder().id(userId).build();
        Program mockProgram = createMockProgram("햄릿", 1L);

        given(userRepository.getReferenceById(Math.toIntExact(userId))).willReturn(mockUser);
        given(programRepository.getReferenceById(programId)).willReturn(mockProgram);
        given(subscribeRepository.save(any(Subscribe.class))).willReturn(any(Subscribe.class));

        // when
        programService.subscribe(userId, programId);

        // then
        then(userRepository).should().getReferenceById(Math.toIntExact(userId));
        then(programRepository).should().getReferenceById(programId);
        then(subscribeRepository).should().save(any(Subscribe.class));
    }

    @Test
    @DisplayName("프로그램 구독 취소 성공")
    void unsubscribe_Success() {
        // given
        Long userId = 1L;
        Long programId = 1L;

        willDoNothing().given(subscribeRepository).deleteSubscribeByUser_IdAndProgram_Id(userId, programId);

        // when
        programService.unsubscribe(userId, programId);

        // then
        then(subscribeRepository).should().deleteSubscribeByUser_IdAndProgram_Id(userId, programId);
    }

    // Helper methods
    private List<Program> createMockPrograms() {
        return Arrays.asList(
                createMockProgram("햄릿", 1L),
                createMockProgram("로미오와 줄리엣", 1L)
        );
    }

    private Program createMockProgram(String name, Long groupId) {
        ProgramGroup programGroup = ProgramGroup.builder()
                .id(groupId)
                .name("연극")
                .build();

        Hall hall = Hall.builder()
                .id(1L)
                .name("대극장")
                .build();

        return Program.builder()
                .id(1L)
                .name(name)
                .programGroup(programGroup)
                .hall(hall)
                .startDate(LocalDate.now().plusDays(7))
                .endDate(LocalDate.now().plusDays(30))
                .runtime(120)
                .ageLimit("전체 관람가")
                .posterUrl("https://example.com/poster.jpg")
                .thumbnailUrl("https://example.com/thumb.jpg")
                .build();
    }

    private List<ProgramArtist> createMockProgramArtists(Program program) {
        Artist artist1 = Artist.builder()
                .id(1L)
                .name("김연기")
                .profileImg("https://example.com/artist1.jpg")
                .spotifyId("spotify123")
                .build();

        Artist artist2 = Artist.builder()
                .id(2L)
                .name("박배우")
                .profileImg("https://example.com/artist2.jpg")
                .spotifyId("spotify456")
                .build();

        ProgramArtist programArtist1 = ProgramArtist.builder()
                .id(new ProgramArtistId(program.getId(), artist1.getId()))
                .program(program)
                .artist(artist1)
                .build();

        ProgramArtist programArtist2 = ProgramArtist.builder()
                .id(new ProgramArtistId(program.getId(), artist2.getId()))
                .program(program)
                .artist(artist2)
                .build();

        return Arrays.asList(programArtist1, programArtist2);
    }

    private List<InformationImage> createMockInformationImages(Program program) {
        InformationImage image1 = InformationImage.builder()
                .id(1L)
                .program(program)
                .imageUrl("https://example.com/info1.jpg")
                .imageOrder(1)
                .build();

        InformationImage image2 = InformationImage.builder()
                .id(2L)
                .program(program)
                .imageUrl("https://example.com/info2.jpg")
                .imageOrder(2)
                .build();

        return Arrays.asList(image1, image2);
    }
}