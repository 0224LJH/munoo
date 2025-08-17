package io.ssafy.munoo.moment.dto;

import io.ssafy.munoo.moment.enums.MomentType;
import io.ssafy.munoo.moment.repository.entity.Moment;
import io.ssafy.munoo.moment.repository.entity.MomentImage;
import io.ssafy.munoo.user.dto.ArticleProfileInfo;
import io.ssafy.munoo.user.repository.entity.User;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MomentInfoDto {

    private Long id;
    private ArticleProfileInfo authorInfo;
    private Long programId;
    private String programName;
    private List<String> imageUrls;
    private MomentType type;
    private String title;
    private String content;
    private boolean liked;
    private Integer likeCount;
    private Integer commentCount;

    public static MomentInfoDto of(Moment moment, List<MomentImage> images, boolean liked) {

        List<String> urls = images.stream().map(MomentImage::getImageUrl).toList();

        User user = moment.getUser();
        ArticleProfileInfo profileInfo = new ArticleProfileInfo(user.getId(), user.getHandle(), user.getProfileUrl());

        return MomentInfoDto.builder()
                .id(moment.getId())
                .programId(moment.getProgram().getId())
                .authorInfo(profileInfo)
                .imageUrls(urls)
                .programName(moment.getProgram().getName())
                .type(moment.getType())
                .liked(liked)
                .likeCount(moment.getLikeCount())
                .commentCount(moment.getCommentCount())
                .title(moment.getTitle())
                .content(moment.getContent())
                .build();
    }
}
