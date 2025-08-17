package io.ssafy.munoo.comment.controller;


import io.ssafy.munoo.comment.dto.CommentGenerationRequestDto;
import io.ssafy.munoo.comment.dto.CommentInfoDto;
import io.ssafy.munoo.comment.service.CommentService;
import io.ssafy.munoo.security.dto.MunooUserDetails;
import java.net.URI;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentService commentService;

    @PostMapping
    public ResponseEntity<?> addComment(@AuthenticationPrincipal MunooUserDetails user,
                                        @RequestBody CommentGenerationRequestDto requestDto) {

        commentService.addComment(user, requestDto);
        return ResponseEntity.created(URI.create("")).build();
    }

    @DeleteMapping("/{commentId}")
    public ResponseEntity<?> deleteComment(@AuthenticationPrincipal MunooUserDetails user,
                                           @PathVariable("commentId") Long commentId) {
        commentService.deleteComment(user, commentId);

        return ResponseEntity.ok(null);
    }

    @GetMapping
    public ResponseEntity<?> getComment(
            @AuthenticationPrincipal MunooUserDetails user,
            @RequestParam("userId") Long userId,
            @RequestParam("momentId") Long momentId) {
        List<CommentInfoDto> infos = commentService.getCommentInfosOfMoment(momentId, userId, user);

        return ResponseEntity.ok(infos);
    }

    @PostMapping("/{commentId}/like/{userId}")
    public ResponseEntity<?> likeComment(@AuthenticationPrincipal MunooUserDetails user,
                                         @PathVariable("commentId") Long commentId,
                                         @PathVariable("userId") Long userId) {
        commentService.addCommentLike(user, commentId, userId);

        return ResponseEntity.ok(null);
    }

    @DeleteMapping("/{commentId}/like/{userId}")
    public ResponseEntity<?> unlikeComment(@AuthenticationPrincipal MunooUserDetails user,
                                           @PathVariable("commentId") Long commentId,
                                           @PathVariable("userId") Long userId) {
        commentService.deleteCommentLike(user, commentId, userId);

        return ResponseEntity.ok(null);
    }
}
