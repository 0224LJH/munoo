package io.ssafy.munoo.user.dto;

import io.ssafy.munoo.user.repository.entity.ProfileItem;
import io.ssafy.munoo.user.repository.entity.ProfileItemType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfileItemDto {
    private Long id;
    private String content;
    private String style;
    private Byte imgOrder;
    private ProfileItemType itemType;

    public static ProfileItemDto of(ProfileItem profileItem){
        return ProfileItemDto.builder()
            .id(profileItem.getId())
            .content(profileItem.getContent())
            .style(profileItem.getStyle())
            .imgOrder(profileItem.getImgOrder())
            .itemType(profileItem.getItemType())
            .build();
    }
}
