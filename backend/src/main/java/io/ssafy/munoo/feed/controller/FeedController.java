package io.ssafy.munoo.feed.controller;

import io.ssafy.munoo.feed.service.FeedService;
import io.ssafy.munoo.moment.enums.MomentType;
import io.ssafy.munoo.security.dto.MunooUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/feed")
public class FeedController {

    private final FeedService feedService;

    @GetMapping
    public ResponseEntity<?> getFeedOf(@RequestParam Long programId, @RequestParam Integer page,
                                       @RequestParam Long userId, @RequestParam(required = false) MomentType momentType,
                                       @AuthenticationPrincipal MunooUserDetails userDetails) {
        if (momentType == null) {
            return ResponseEntity.ok(feedService.getFeedOf(programId, page, userId, userDetails.getUser().getId()));
        }
        return ResponseEntity.ok(feedService.getFeedOfType(programId, --page, momentType));
    }
}
