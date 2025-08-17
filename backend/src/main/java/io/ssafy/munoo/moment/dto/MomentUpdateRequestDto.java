package io.ssafy.munoo.moment.dto;

import io.ssafy.munoo.moment.enums.MomentType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MomentUpdateRequestDto {
    private String title;
    private String content;
    private MomentType momentType;
}
