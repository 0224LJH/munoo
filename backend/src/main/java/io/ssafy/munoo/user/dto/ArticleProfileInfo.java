package io.ssafy.munoo.user.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;


@Data
@NoArgsConstructor
@AllArgsConstructor
public class ArticleProfileInfo {
    private Long id;
    private String handle;
    private String profileImageUrl;
}