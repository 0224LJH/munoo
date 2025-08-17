package io.ssafy.munoo.user.controller;

import io.ssafy.munoo.global.exception.ArgumentException;
import io.ssafy.munoo.security.dto.MunooUserDetails;
import io.ssafy.munoo.user.dto.CreateProfileItemsRequestDto;
import io.ssafy.munoo.user.dto.DeleteProfileItemsRequestDto;
import io.ssafy.munoo.user.dto.ExistUserDto;
import io.ssafy.munoo.user.dto.GetProfileItemsResponseDto;
import io.ssafy.munoo.user.dto.JoinRequestDto;
import io.ssafy.munoo.user.dto.PasswordResetRequestDto;
import io.ssafy.munoo.user.dto.ProfileInfoDto;
import io.ssafy.munoo.user.dto.ProfileStyleDto;
import io.ssafy.munoo.user.dto.UpdatePasswordRequestDto;
import io.ssafy.munoo.user.dto.UpdateProfileItemsRequestDto;
import io.ssafy.munoo.user.dto.UpdateProfileRequestDto;
import io.ssafy.munoo.user.service.FollowService;
import io.ssafy.munoo.user.service.ProfileService;
import io.ssafy.munoo.user.service.UserSearchService;
import io.ssafy.munoo.user.service.UserService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;


@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final UserSearchService userSearchService;
    private final FollowService followService;
    private final ProfileService profileService;

    @PostMapping(path = "/join", consumes = {"multipart/form-data"})
    public ResponseEntity<Void> join(
            @RequestPart("data") JoinRequestDto joinRequestDto,
            @RequestPart(value = "file", required = false) MultipartFile profileImage) {
        Long userId = userService.join(joinRequestDto, profileImage);
        return ResponseEntity.created(URI.create("")).build();
    }

    @GetMapping("/handle")
    public ResponseEntity<?> searchUserByHandle(@RequestParam String keyword, @RequestParam("userId") Long userId) {
        return ResponseEntity.ok(userSearchService.searchBriefInfoByHandleOfUser(keyword, userId));
    }

    @GetMapping("/username")
    public ResponseEntity<?> searchUserByUsername(@RequestParam String keyword, @RequestParam int page) {
        return ResponseEntity.ok(userSearchService.searchBriefInfoByUsername(keyword, PageRequest.of(page, 20)));
    }

    @GetMapping(path = "/duplicate-check")
    public ResponseEntity<ExistUserDto> duplicateCheck(@RequestParam(required = false) String email, @RequestParam(required = false) String handle) {
        ExistUserDto existUserInfo = null;
        
        if(email != null){
            existUserInfo = userService.isExistEmail(email);
        }

        if(handle != null){
            existUserInfo = userService.isExistHandle(handle);
        }

        if(existUserInfo==null){
            throw ArgumentException.ofField("email and handle");
        }

        return ResponseEntity.ok(existUserInfo);
    }

    @PatchMapping(path = "/{userId}/profile", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Void> updateProfile(
            @PathVariable Long userId,
            @RequestPart("data") UpdateProfileRequestDto updateProfileRequestDto,
            @RequestPart(value = "file", required = false) MultipartFile profileImage,
            @AuthenticationPrincipal MunooUserDetails authUser) {
        userService.updateProfile(userId, updateProfileRequestDto, profileImage, authUser.getUser().getId());
        return ResponseEntity.ok().build();
    }

    @PatchMapping(path = "/{userId}/password")
    public ResponseEntity<Void> updatePassword(
            @PathVariable Long userId,
            @RequestBody UpdatePasswordRequestDto updatePasswordRequestDto,
            @AuthenticationPrincipal MunooUserDetails authUser) {
        userService.updatePassword(userId, authUser.getUser().getId(), updatePasswordRequestDto);
        return ResponseEntity.ok().build();
    }

    @PatchMapping(path = "/password")
    public ResponseEntity<Void> updateRandomPassword(@RequestBody PasswordResetRequestDto request) {
        userService.updateRandomPassword(request.getEmail(), request.getCode());
        return ResponseEntity.ok().build();
    }

    @GetMapping(path = "/{userId}/profile")
    public ResponseEntity<ProfileInfoDto> getProfileInfo(@PathVariable Long userId) {
        return ResponseEntity.ok(userService.getProfileInfo(userId));
    }

    @GetMapping(path = "/{userId}/profile/style")
    public ResponseEntity<ProfileStyleDto> getProfileStyle(@PathVariable Long userId) {
        return ResponseEntity.ok(profileService.getProfileStyle(userId));
    }

    @PatchMapping(path = "/{userId}/profile/style")
    public ResponseEntity<Void> updateProfileStyle(@PathVariable Long userId,
                                                   @RequestBody ProfileStyleDto profileStyleDto,
                                                   @AuthenticationPrincipal MunooUserDetails authUser) {
        profileService.updateProfileStyle(userId, profileStyleDto, authUser.getUser().getId());
        return ResponseEntity.ok().build();
    }

    @GetMapping(path = "/{followerId}/follow/{followeeId}")
    public ResponseEntity<?> isFollowing(@PathVariable Long followerId, @PathVariable Long followeeId,
                                         @AuthenticationPrincipal MunooUserDetails authUser) {

        boolean result = followService.isFollowing(followerId, followeeId, authUser.getUser().getId());

        return ResponseEntity.ok(result);
    }

    @PostMapping(path = "/{followerId}/follow/{followeeId}")
    public ResponseEntity<Void> follow(@PathVariable Long followerId, @PathVariable Long followeeId,
                                       @AuthenticationPrincipal MunooUserDetails authUser) {

        followService.follow(followerId, followeeId, authUser.getUser().getId());

        return ResponseEntity.created(URI.create("")).build();
    }

    @DeleteMapping(path = "/{followerId}/follow/{followeeId}")
    public ResponseEntity<Void> unfollow(@PathVariable Long followerId, @PathVariable Long followeeId,
                                         @AuthenticationPrincipal MunooUserDetails authUser) {
        followService.unfollow(followerId, followeeId, authUser.getUser().getId());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{userId}/follower")
    public ResponseEntity<?> getFollowers(@PathVariable Long userId) {
        return ResponseEntity.ok(followService.getFollowersInfo(userId));
    }

    @GetMapping("/{userId}/followee")
    public ResponseEntity<?> getFollowees(@PathVariable Long userId) {
        return ResponseEntity.ok(followService.getFolloweesInfo(userId));
    }

    @GetMapping(path = "/{userId}/profile/item")
    public ResponseEntity<GetProfileItemsResponseDto> getProfileItems(@PathVariable Long userId) {

        GetProfileItemsResponseDto profileItems = GetProfileItemsResponseDto.builder()
                .profileItems(profileService.getProfileItems(userId))
                .build();

        return ResponseEntity.ok(profileItems);
    }

    @PostMapping(path = "/{userId}/profile/item", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Void> addProfileItems(@PathVariable Long userId,
                                                @RequestPart("data") CreateProfileItemsRequestDto request,
                                                @RequestPart(value = "images", required = false) List<MultipartFile> images,
                                                @AuthenticationPrincipal MunooUserDetails authUser) {
        profileService.addProfileItems(userId, request.getProfileItems(), images != null ? images : new ArrayList<>(),
                authUser.getUser().getId());
        return ResponseEntity.created(URI.create(String.format("/api/user/%d/profile/items", userId))).build();
    }

    @DeleteMapping(path = "/{userId}/profile/item")
    public ResponseEntity<Void> deleteProfileItems(@PathVariable Long userId,
                                                   @RequestBody DeleteProfileItemsRequestDto request,
                                                   @AuthenticationPrincipal MunooUserDetails authUser) {
        profileService.deleteProfileItems(userId, request.getProfileItemIds(), authUser.getUser().getId());
        return ResponseEntity.ok().build();
    }

    @PatchMapping(path = "/{userId}/profile/item")
    public ResponseEntity<Void> updateProfileItems(@PathVariable Long userId,
                                                   @RequestBody UpdateProfileItemsRequestDto request,
                                                   @AuthenticationPrincipal MunooUserDetails authUser) {
        profileService.updateProfileItems(userId, request.getProfileItems(), authUser.getUser().getId());
        return ResponseEntity.ok().build();
    }

}