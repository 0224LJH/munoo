package io.ssafy.munoo.comment.dto;

import io.ssafy.munoo.comment.repository.entity.Comment;
import io.ssafy.munoo.user.dto.ArticleProfileInfo;
import io.ssafy.munoo.user.repository.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CommentInfoDto {

    private Long id;
    private Long momentId;
    private Long parentCommentId;
    private String text;
    private boolean liked;
    private Integer likeCount;
    private ArticleProfileInfo authorInfo;

    public static CommentInfoDto of(Comment comment, boolean liked) {
        Comment parentComment = comment.getParentComment();

        User author = comment.getOwner();

        ArticleProfileInfo articleProfileInfo = new ArticleProfileInfo(author.getId(), author.getHandle(),
                author.getProfileUrl());

        return CommentInfoDto.builder()
                .id(comment.getId())
                .momentId(comment.getMoment().getId())
                .parentCommentId(parentComment == null ? null : parentComment.getId())
                .authorInfo(articleProfileInfo)
                .likeCount(comment.getLikeCount())
                .liked(liked)
                .text(comment.getText())
                .build();
    }
}
