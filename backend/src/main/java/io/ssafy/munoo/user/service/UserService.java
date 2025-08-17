package io.ssafy.munoo.user.service;

import io.ssafy.munoo.auth.service.EmailAuthenticationService;
import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.global.exception.auth.AuthException;
import io.ssafy.munoo.global.exception.auth.EmailException;
import io.ssafy.munoo.global.exception.user.UserException;
import io.ssafy.munoo.image.config.ImageCategory;
import io.ssafy.munoo.image.service.ImageService;
import io.ssafy.munoo.user.dto.ExistUserDto;
import io.ssafy.munoo.user.dto.JoinRequestDto;
import io.ssafy.munoo.user.dto.ProfileInfoDto;
import io.ssafy.munoo.user.dto.UpdatePasswordRequestDto;
import io.ssafy.munoo.user.dto.UpdateProfileRequestDto;
import io.ssafy.munoo.user.repository.FollowRepository;
import io.ssafy.munoo.user.repository.UserRepository;
import io.ssafy.munoo.user.repository.entity.User;
import jakarta.mail.internet.MimeMessage;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final FollowRepository followRepository;
    private final PasswordEncoder passwordEncoder;

    private final EmailAuthenticationService emailAuthenticationService;
    private final ImageService imageService;
    private final UserJoinAfterService userJoinAfterService;

    @Transactional
    public Long join(JoinRequestDto joinRequestDto, MultipartFile profileImage) {
        joinRequestDto.validate();

        if (userRepository.findByEmail(joinRequestDto.getEmail()) != null) {
            throw UserException.alreadyExistEmail();
        }

        if (userRepository.findByHandle(joinRequestDto.getHandle()) != null) {
            throw UserException.alreadyExistHandle();
        }

        String profileUrl = "";

        if (profileImage != null && !profileImage.isEmpty() && profileImage.getSize() != 0) {
            profileUrl = imageService.saveMultipartFile(profileImage, ImageCategory.PROFILE);
        }

        User user = User.builder()
                .email(joinRequestDto.getEmail())
                .password(passwordEncoder.encode(joinRequestDto.getPassword()))
                .username(joinRequestDto.getUsername())
                .handle(joinRequestDto.getHandle())
                .profileUrl(profileUrl)
                .provider("local")
                .providerId(joinRequestDto.getEmail())// 기본 권한 설정
                .build();

        userRepository.save(user);

        userJoinAfterService.joinAfter(user.getId());

        return user.getId();
    }

    public ExistUserDto isExistEmail(String email) {
        User user = userRepository.findByEmail(email);

        return ExistUserDto.of(user);
    }

    public ExistUserDto isExistHandle(String handle) {
        User user = userRepository.findByHandle(handle);
        return ExistUserDto.of(user);
    }

    public ProfileInfoDto getProfileInfo(Long userId) {
        User user = findById(userId);

        Integer followerCount = followRepository.countByFollowerId(userId);
        Integer followingCount = followRepository.countByFolloweeId(userId);

        return ProfileInfoDto.of(user, followerCount, followingCount);
    }

    @Transactional
    public void updateProfile(Long userId, UpdateProfileRequestDto updateProfileRequestDto,
                              MultipartFile profileImage, Long currentUserId) {
        if (!currentUserId.equals(userId)) {
            throw AuthException.mismatchUserId();
        }

        updateProfileRequestDto.validate();

        User user = findById(userId);

        if (profileImage != null) {
            String profileUrl = imageService.saveMultipartFile(profileImage, ImageCategory.PROFILE);
            user.setProfileUrl(profileUrl);
        }

        if (!isDtoElementBlank(updateProfileRequestDto.getUsername())) {
            user.setUsername(updateProfileRequestDto.getUsername());
        }

        if (updateProfileRequestDto.getIntroduction() != null) {
            user.setIntroduction(updateProfileRequestDto.getIntroduction());
        }

        if (!isDtoElementBlank(updateProfileRequestDto.getHandle())) {

            if (userRepository.findByHandle(updateProfileRequestDto.getHandle()) != null) {
                throw UserException.alreadyExistHandle();
            }

            user.setHandle(updateProfileRequestDto.getHandle());
        }

        userRepository.save(user);
    }

    @Transactional
    public void updatePassword(Long userId, Long currentUserId, UpdatePasswordRequestDto updatePasswordRequestDto) {
        if (!currentUserId.equals(userId)) {
            throw AuthException.mismatchUserId();
        }

        updatePasswordRequestDto.validate();

        User user = findById(userId);

        String originPassword = updatePasswordRequestDto.getOriginPassword();

        if (!passwordEncoder.matches(originPassword, user.getPassword())) {
            throw UserException.mismatchPassword();
        }

        user.setPassword(passwordEncoder.encode(updatePasswordRequestDto.getNewPassword()));

        userRepository.save(user);
    }

    @Transactional
    public void updateRandomPassword(String email, String code) {
        emailAuthenticationService.checkVerificationCode(email, code);

        User user = userRepository.findByEmail(email);
        String newPassword = emailAuthenticationService.createVerificationCode();
        user.setPassword(passwordEncoder.encode(newPassword));

        userRepository.save(user);

        try {
            MimeMessage form = emailAuthenticationService.createRePasswordEmailForm(email, newPassword);

            emailAuthenticationService.sendEmail(email, form);
        } catch (Exception e) {
            throw EmailException.failToSendEmail();
        }
    }

    public User findById(Long userId) {
        return userRepository.findById(userId).orElseThrow(ResourceNotFoundException::ofUser);
    }

    private boolean isDtoElementBlank(String dtoElement) {
        return dtoElement == null || dtoElement.isBlank();
    }
}
