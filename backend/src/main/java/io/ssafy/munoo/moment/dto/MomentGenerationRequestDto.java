package io.ssafy.munoo.moment.dto;

import io.ssafy.munoo.global.exception.ArgumentException;
import io.ssafy.munoo.moment.enums.MomentType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MomentGenerationRequestDto {

    private Long userId;
    private Long programId;
    private MomentType momentType;
    private String title;
    private String content;


    public void validate() {
        if (userId == null || programId == null || momentType == null || title == null || content == null) {
            throw ArgumentException.ofRequest();
        }
    }
}
