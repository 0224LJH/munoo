package io.ssafy.munoo.user.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class BriefProfileInfoDto {
    private Long id;
    private String username;
    private String handle;
    private String profileUrl;
}
