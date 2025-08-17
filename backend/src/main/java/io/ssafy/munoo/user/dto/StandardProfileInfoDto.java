package io.ssafy.munoo.user.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StandardProfileInfoDto {
    private Long id;
    private String username;
    private String handle;
    private String profileImageUrl;
    private String introduction;
}
