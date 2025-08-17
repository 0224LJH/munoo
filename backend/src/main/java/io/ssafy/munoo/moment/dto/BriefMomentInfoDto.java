package io.ssafy.munoo.moment.dto;

import io.ssafy.munoo.moment.enums.MomentType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BriefMomentInfoDto {
    private Long momentId;
    private String title;
    private String content;
    private String imageUrl;
    private String programName;
    private MomentType momentType;
}
