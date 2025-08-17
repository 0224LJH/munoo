package io.ssafy.munoo.stamp.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import io.ssafy.munoo.security.dto.MunooUserDetails;
import io.ssafy.munoo.stamp.dto.GetUserStampsRequestDto;
import io.ssafy.munoo.stamp.dto.StampDto;
import io.ssafy.munoo.stamp.service.UserStampService;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/stamp")
public class UserStampController {

    private final UserStampService userStampService;

    @GetMapping("/user")
    public ResponseEntity<GetUserStampsRequestDto> getUserStamps(@RequestParam Long userId, @AuthenticationPrincipal MunooUserDetails authUser) {
        List<StampDto> userStamps = userStampService.getUserStamp(authUser.getUser().getId(), userId);
        
        GetUserStampsRequestDto getUserStampsRequestDto = GetUserStampsRequestDto.builder()
                .userStamps(userStamps)
                .build();
        
        return ResponseEntity.ok(getUserStampsRequestDto);
    }
}
