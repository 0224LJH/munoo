package io.ssafy.munoo.user.dto;

import io.ssafy.munoo.user.repository.entity.User;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfileInfoDto {
    private String userName;
    private String profileImageUrl;
    private Integer followerCount;
    private Integer followingCount;
    private String introduction;
    private String handle;

    public static ProfileInfoDto of(User user, Integer followerCount, Integer followingCount) {
        return ProfileInfoDto.builder()
                .userName(user.getUsername())
                .profileImageUrl(user.getProfileUrl())
                .followerCount(followerCount)
                .followingCount(followingCount)
                .introduction(user.getIntroduction())
                .handle(user.getHandle())
                .build();
    }
}
