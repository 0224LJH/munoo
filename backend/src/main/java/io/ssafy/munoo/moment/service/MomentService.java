package io.ssafy.munoo.moment.service;

import io.ssafy.munoo.comment.service.CommentDeleteService;
import io.ssafy.munoo.elastic.service.ElasticService;
import io.ssafy.munoo.event.publisher.MasterEventPublisher;
import io.ssafy.munoo.global.exception.LikeException;
import io.ssafy.munoo.global.exception.NoAuthorityException;
import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.image.config.ImageCategory;
import io.ssafy.munoo.image.dto.ImageProcessRequestDTO;
import io.ssafy.munoo.image.dto.ImageProcessResponseDTO;
import io.ssafy.munoo.image.service.ImageService;
import io.ssafy.munoo.image.source.FileImageSource;
import io.ssafy.munoo.image.source.ImageSource;
import io.ssafy.munoo.moment.dto.BriefMomentInfoDto;
import io.ssafy.munoo.moment.dto.MomentGenerationRequestDto;
import io.ssafy.munoo.moment.dto.MomentInfoDto;
import io.ssafy.munoo.moment.dto.MomentUpdateRequestDto;
import io.ssafy.munoo.moment.enums.MomentType;
import io.ssafy.munoo.moment.event.MomentImageProcessCompletionEvent;
import io.ssafy.munoo.moment.repository.MomentImageRepository;
import io.ssafy.munoo.moment.repository.MomentLikeRepository;
import io.ssafy.munoo.moment.repository.MomentQueryRepository;
import io.ssafy.munoo.moment.repository.MomentRepository;
import io.ssafy.munoo.moment.repository.entity.Moment;
import io.ssafy.munoo.moment.repository.entity.MomentImage;
import io.ssafy.munoo.moment.repository.entity.MomentLike;
import io.ssafy.munoo.moment.repository.entity.MomentLikeId;
import io.ssafy.munoo.notification.repository.entity.NotificationType;
import io.ssafy.munoo.notification.service.NotificationService;
import io.ssafy.munoo.program.repository.entity.Program;
import io.ssafy.munoo.program.service.ProgramService;
import io.ssafy.munoo.ranking.enums.ScoreAction;
import io.ssafy.munoo.ranking.service.RankingService;
import io.ssafy.munoo.recommend.enums.ProgramScoreAction;
import io.ssafy.munoo.recommend.service.ProgramRankService;
import io.ssafy.munoo.security.dto.MunooUserDetails;
import io.ssafy.munoo.user.repository.entity.User;
import io.ssafy.munoo.user.service.FollowService;
import io.ssafy.munoo.user.service.UserService;
import java.io.File;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MomentService {

    private final MomentRepository momentRepository;
    private final MomentLikeRepository momentLikeRepository;
    private final MomentImageRepository momentImageRepository;
    private final MomentQueryRepository momentQueryRepository;

    private final CommentDeleteService commentDeleteService;

    private final RankingService rankingService;
    private final ImageService imageService;
    private final ElasticService elasticService;
    private final ProgramService programService;
    private final FollowService followService;
    private final UserService userService;
    private final ProgramRankService programRankService;


    private final NotificationService notificationService;
    private final MasterEventPublisher masterEventPublisher;
    private final ApplicationEventPublisher eventPublisher;

    @Transactional
    public void refreshElastic() {
        List<Moment> moments = momentRepository.findAll();

        for (Moment m : moments) {
            String key = elasticService.saveMoment(m, m.getProgram().getName());
            m.setElasticId(key);
        }
    }

    @Transactional
    public void addMoment(MunooUserDetails user, MomentGenerationRequestDto request, List<MultipartFile> momentImages) {
        request.validate();

        if (!request.getUserId().equals(user.getUser().getId())) {
            throw NoAuthorityException.forUser();
        }

        User author = userService.findById(request.getUserId());

        Program program = programService.findById(request.getProgramId());

        Moment moment = Moment.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .type(request.getMomentType())
                .user(author)
                .program(program)
                .build();

        momentRepository.save(moment);

        String elasticId = elasticService.saveMoment(moment, program.getName());
        moment.setElasticId(elasticId);

        if (momentImages != null && !momentImages.isEmpty()) {
            updateLoadingImage(moment.getId());

            List<ImageSource> fileImageSources = new ArrayList<>();

            for (MultipartFile file : momentImages) {
                log.info("파일명 : {} , 파일 크기 : {}", file.getOriginalFilename(), file.getSize());
                fileImageSources.add(new FileImageSource(file));
            }

            ImageProcessRequestDTO requestDTO = new ImageProcessRequestDTO(fileImageSources, ImageCategory.MOMENT);

            CompletableFuture<ImageProcessResponseDTO> originalImageProcessResult = imageService.processImage(
                    requestDTO);

            ImageProcessRequestDTO thumbNailRequestDTO = new ImageProcessRequestDTO(
                    List.of(fileImageSources.get(0)),
                    ImageCategory.MOMENT_THUMBNAIL
            );

            CompletableFuture<ImageProcessResponseDTO> thumbnailImageProcessResult = imageService.processImage(
                    thumbNailRequestDTO);

            CompletableFuture.allOf(thumbnailImageProcessResult, originalImageProcessResult)
                    .thenAccept(v -> {
                        try {
                            List<String> results = originalImageProcessResult.get().getProcessedImageNames();
                            results.addAll(thumbnailImageProcessResult.get().getProcessedImageNames());
                            eventPublisher.publishEvent(new MomentImageProcessCompletionEvent(results, moment.getId()));
                        } catch (Exception e) {
                            log.error("요청 처리 실패,{}", e.toString());
                            momentRepository.deleteById(moment.getId());
                            deleteRelatedOfMoment(moment.getId(), program.getId());
                        }
                    }).exceptionally(ex -> {
                        log.error("이미지 처리 실패 ,{}", ex.toString());
                        deleteRelatedOfMoment(moment.getId(), program.getId());
                        return null;
                    });
        }
        programRankService.updateProgramRankByProgram(program, ProgramScoreAction.CREATE_MOMENT);

        List<User> followers = followService.getFollowersId(author.getId());
        notificationService.publishEvent(followers, author, NotificationType.NEW_MOMENT);

        masterEventPublisher.publishCreateMomentEvent(author.getId(), moment.getId());
    }

    @Transactional
    public void updateLoadingImage(Long momentId) {
        Moment moment = momentRepository.findById(momentId).orElseThrow(ResourceNotFoundException::ofMoment);

        MomentImage loadingImage = MomentImage.builder()
                .moment(moment)
                .imageUrl("thumb_moment_loading_icon.gif")
                .imageOrder(0)
                .build();

        momentImageRepository.saveAndFlush(loadingImage);
    }

    @EventListener(MomentImageProcessCompletionEvent.class)
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void updateImages(MomentImageProcessCompletionEvent event) throws InterruptedException {
        Long momentId = event.getMomentId();
        List<String> urls = event.getProcessedFileNames();

        Thread.sleep(1000L);
        Moment moment = loadMomentWithRetry(momentId);
        momentImageRepository.deleteByMomentId(moment.getId());
        momentImageRepository.flush();

        List<MomentImage> processedImages = new ArrayList<>();
        for (int index = 0; index < urls.size(); ++index) {
            processedImages.add(MomentImage.builder()
                    .moment(moment)
                    .imageUrl(urls.get(index))
                    .imageOrder(index)
                    .build());
        }

        momentImageRepository.saveAll(processedImages);
    }

    private Moment loadMomentWithRetry(Long momentId) {
        int attempts = 0;
        while (true) {
            try {
                return momentRepository.findById(momentId).orElseThrow(ResourceNotFoundException::ofMoment);
            } catch (ResourceNotFoundException ex) {
                if (++attempts >= 300) {
                    throw ex;
                }
                try {
                    Thread.sleep(50L * attempts);
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                }
            }
        }
    }


    @Transactional
    public void editMoment(MunooUserDetails userDetails, Long momentId, MomentUpdateRequestDto requestDto) {
        Moment moment = momentRepository.findById(momentId).orElseThrow(ResourceNotFoundException::ofMoment);

        if (!moment.getUser().getId().equals(userDetails.getUser().getId())) {
            throw NoAuthorityException.forMoment();
        }

        if (requestDto.getTitle() != null && !requestDto.getTitle().trim().isBlank()) {
            moment.setTitle(requestDto.getTitle());
        }

        if (requestDto.getContent() != null && !requestDto.getContent().trim().isBlank()) {
            moment.setContent(requestDto.getContent());
        }

        if (requestDto.getMomentType() != null) {
            moment.setType(requestDto.getMomentType());
        }

        rankingService.addScore(momentId, ScoreAction.EDIT);
        elasticService.updateMoment(moment);
    }

    @Transactional
    public void deleteMoment(MunooUserDetails userDetails, Long momentId) {
        Moment moment = momentRepository.findById(momentId).orElseThrow(ResourceNotFoundException::ofMoment);

        if (!moment.getUser().getId().equals(userDetails.getUser().getId())) {
            throw NoAuthorityException.forMoment();
        }

        // 추후에 종속되는 엔티티(Ex. 댓글/사진 정보, 좋아요 등등) 제거 필요.
        deleteRelatedOfMoment(momentId, moment.getProgram().getId());
        elasticService.deleteMoment(moment);
    }

    @Transactional
    private void deleteRelatedOfMoment(Long momentId, Long programId) {
        List<MomentImage> images = momentImageRepository.findAllByMomentId(momentId);

        for (MomentImage image : images) {
            File file = new File(image.getImageUrl());

            if (file.exists()) {
                file.delete();
            }
        }

        programRankService.updateProgramRankByProgramId(programId, ProgramScoreAction.DELETE_MOMENT);

        commentDeleteService.deleteAllCommentOf(momentId);

        momentImageRepository.deleteByMomentId(momentId);
        rankingService.deleteByMomentId(momentId);
        momentLikeRepository.deleteByMomentId(momentId);
        momentRepository.deleteById(momentId);
    }


    public MomentInfoDto getMomentInfo(MunooUserDetails userDetails, Long userId, Long momentId) {
        Moment moment = momentRepository.findById(momentId).orElseThrow(ResourceNotFoundException::ofMoment);

        List<MomentImage> images = momentImageRepository.findAllByMomentId(momentId);

        boolean liked = momentLikeRepository.existsByMomentIdAndUserId(momentId, userId);

        rankingService.addScore(momentId, ScoreAction.VIEW);
        return MomentInfoDto.of(moment, images, liked);
    }

    @Transactional
    public void addMomentLike(MunooUserDetails userDetails, Long momentId, Long userId) {
        if (momentLikeRepository.existsById_MomentIdAndId_UserId(momentId, userId)) {
            throw LikeException.ofLikeExists();
        }

        Moment moment = momentRepository.findById(momentId).orElseThrow(ResourceNotFoundException::ofMoment);

        User user = userService.findById(userId);

        if (!user.getId().equals(userDetails.getUser().getId())) {
            throw NoAuthorityException.forUser();
        }

        MomentLikeId momentLikeId = MomentLikeId.builder()
                .momentId(momentId)
                .userId(userId)
                .build();

        MomentLike momentLike = MomentLike.builder()
                .id(momentLikeId)
                .moment(moment)
                .user(user)
                .build();

        momentLikeRepository.save(momentLike);

        moment.setLikeCount(moment.getLikeCount() + 1);

        masterEventPublisher.publishGiveMomentLikeEvent(userId, momentId);

        if (userId.equals(moment.getUser().getId())) {
            return;
        }

        rankingService.addScore(momentId, ScoreAction.LIKE);
        List<User> eventListener = List.of(moment.getUser());
        notificationService.publishEvent(eventListener, user, NotificationType.MOMENT_LIKE);
    }

    @Transactional
    public void deleteMomentLike(MunooUserDetails userDetails, Long momentId, Long userId) {
        if (!momentLikeRepository.existsById_MomentIdAndId_UserId(momentId, userId)) {
            throw ResourceNotFoundException.ofLike();
        }

        Moment moment = momentRepository.findById(momentId).orElseThrow(ResourceNotFoundException::ofMoment);

        User user = userService.findById(userId);

        if (!user.getId().equals(userDetails.getUser().getId())) {
            throw NoAuthorityException.forMoment();
        }
        momentLikeRepository.deleteById_MomentIdAndId_UserId(momentId, userId);
        rankingService.addScore(momentId, ScoreAction.UNLIKE);
        moment.setLikeCount(moment.getLikeCount() - 1);
    }

    public List<BriefMomentInfoDto> getNewMomentOfFollowingAndProgram(long programId, long userId, int count) {

        LocalDateTime recentLimit = LocalDateTime.now().minusDays(2);
        return momentQueryRepository.getFollowingNewMomentOfProgram(userId, programId, recentLimit, count);
    }

    public Moment findById(Long momentId) {
        return momentRepository.findById(momentId).orElseThrow(ResourceNotFoundException::ofMoment);
    }

    public List<Long> getNewMoments(Long programId, Pageable pageable) {
        return momentRepository.findByProgramId(programId, pageable);
    }

    public List<Long> getNewMomentsOfType(Long programId, MomentType momentType, Pageable pageable) {
        return momentRepository.findByProgramIdAndType(programId, momentType, pageable);
    }

    public List<MomentInfoDto> findAllOfUser(Long userId, Long id) {
        if (!userId.equals(id)) {
            throw NoAuthorityException.forUser();
        }

        List<Moment> moments = momentRepository.findAllByUserId(userId);

        List<MomentInfoDto> result = new ArrayList<>();

        for (Moment moment : moments) {
            List<MomentImage> images = momentImageRepository.findAllByMomentId(moment.getId());
            boolean liked = momentLikeRepository.existsByMomentIdAndUserId(moment.getId(), userId);
            result.add(MomentInfoDto.of(moment, images, liked));
        }

        return result;
    }

    public Page<BriefMomentInfoDto> getBriefInfoOfNewMoments(Long programId, Pageable pageable) {
        return momentRepository.findBriefInfoByProgramId(programId, pageable);
    }

    public Page<BriefMomentInfoDto> getBriefInfoOfNewMomentsOfType(Long programId, MomentType momentType,
                                                                   Pageable pageable) {
        return momentRepository.findBriefInfoOfTypeByProgramId(programId, momentType, pageable);
    }
}
