package io.ssafy.munoo.user.dto;

import io.ssafy.munoo.user.repository.entity.ProfileStyle;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ProfileStyleDto {
    private String backgroundColor;
    private String textColor;

    public static ProfileStyleDto of(ProfileStyle profileStyle){
        return ProfileStyleDto.builder()
            .backgroundColor(profileStyle.getBackgroundColor())
            .textColor(profileStyle.getTextColor())
            .build();
    }
}
