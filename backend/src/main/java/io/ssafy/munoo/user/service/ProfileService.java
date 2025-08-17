package io.ssafy.munoo.user.service;

import io.ssafy.munoo.global.exception.NoAuthorityException;
import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.image.config.ImageCategory;
import io.ssafy.munoo.image.service.ImageService;
import io.ssafy.munoo.user.dto.ProfileItemDto;
import io.ssafy.munoo.user.dto.ProfileStyleDto;
import io.ssafy.munoo.user.repository.ProfileItemRepository;
import io.ssafy.munoo.user.repository.ProfileStyleRepository;
import io.ssafy.munoo.user.repository.UserRepository;
import io.ssafy.munoo.user.repository.entity.ProfileItem;
import io.ssafy.munoo.user.repository.entity.ProfileItemType;
import io.ssafy.munoo.user.repository.entity.ProfileStyle;
import io.ssafy.munoo.user.repository.entity.User;
import jakarta.transaction.Transactional;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final ProfileStyleRepository profileStyleRepository;
    private final ProfileItemRepository profileItemRepository;
    private final UserRepository userRepository;
    private final ImageService imageService;

    public void createProfileStyle(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(ResourceNotFoundException::ofUser);
        
        ProfileStyle profileStyle = ProfileStyle.builder()
            .user(user)
            .build();

        profileStyleRepository.save(profileStyle);
    }

    public ProfileStyleDto getProfileStyle(Long userId) {
        ProfileStyle profileStyle = profileStyleRepository.findByUserId(userId);

        if (profileStyle == null) {
            throw ResourceNotFoundException.ofProfileStyle();
        }

        return ProfileStyleDto.of(profileStyle);
    }

    public void updateProfileStyle(Long userId, ProfileStyleDto profileStyleDto, Long currentUserId) {
        if (!userId.equals(currentUserId)) {
            throw NoAuthorityException.forUser();
        }

        ProfileStyle profileStyle = profileStyleRepository.findByUserId(userId);

        if (profileStyle == null) {
            throw ResourceNotFoundException.ofProfileStyle();
        }

        profileStyle.setBackgroundColor(profileStyleDto.getBackgroundColor());
        profileStyle.setTextColor(profileStyleDto.getTextColor());

        profileStyleRepository.save(profileStyle);
    }

    public List<ProfileItemDto> getProfileItems(Long userId) {
        List<ProfileItem> profileItems = profileItemRepository.findByUserId(userId);

        if (profileItems.isEmpty()) {
            throw ResourceNotFoundException.ofProfileItems();
        }

        List<ProfileItemDto> profileItemDtos = profileItems.stream()
                .map(ProfileItemDto::of)
                .collect(Collectors.toList());

        return profileItemDtos;
    }

    @Transactional
    public void addProfileItems(Long userId, List<ProfileItemDto> createProfileItemDtos,
                                List<MultipartFile> images, Long currentUserId) {
        if (!userId.equals(currentUserId)) {
            throw NoAuthorityException.forUser();
        }

        User user = userRepository.findById(userId)
                .orElseThrow(ResourceNotFoundException::ofUser);

        int imageIndex = 0;

        List<ProfileItem> profileItems = new ArrayList<>();

        for (ProfileItemDto createProfileItemDto : createProfileItemDtos) {
            // IMAGE 타입인 경우 이미지 처리
            if (createProfileItemDto.getItemType() == ProfileItemType.IMAGE) {
                MultipartFile image = images.get(imageIndex);

                createProfileItemDto.setContent(
                    imageService.saveMultipartFile(image, ImageCategory.PROFILE_ITEM)
                );

                imageIndex++;
            }

            ProfileItem profileItem = ProfileItem.of(createProfileItemDto, user);

            profileItems.add(profileItem);
        }

        profileItemRepository.saveAll(profileItems);
    }

    public void deleteProfileItems(Long userId, List<Long> profileItemIds, Long currentUserId) {
        if (!userId.equals(currentUserId)) {
            throw NoAuthorityException.forUser();
        }

        profileItemRepository.deleteAllByIdInBatch(profileItemIds);
    }

    @Transactional
    public void updateProfileItems(Long userId, List<ProfileItemDto> profileItemDtos, Long currentUserId) {
        if (!userId.equals(currentUserId)) {
            throw NoAuthorityException.forUser();
        }

        List<ProfileItem> userProfileItems = profileItemRepository.findByUserId(userId);

        if (userProfileItems.isEmpty()) {
            throw ResourceNotFoundException.ofProfileItems();
        }

        Map<Long, ProfileItemDto> profileItemDtoMap = new HashMap<>();

        for (ProfileItemDto profileItemDto : profileItemDtos) {
            profileItemDtoMap.put(profileItemDto.getId(), profileItemDto);
        }

        List<ProfileItem> itemsToUpdate = new ArrayList<>();

        for (ProfileItem userProfileItem : userProfileItems) {
            if (!profileItemDtoMap.containsKey(userProfileItem.getId())) {
                continue;
            }

            ProfileItemDto profileItemDto = profileItemDtoMap.get(userProfileItem.getId());

            userProfileItem.update(profileItemDto);

            itemsToUpdate.add(userProfileItem);
        }

        if (!itemsToUpdate.isEmpty()) {
            profileItemRepository.saveAll(itemsToUpdate);
        }
    }
}
