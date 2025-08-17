package io.ssafy.munoo.comment.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CommentGenerationRequestDto {

    private Long userId;
    private Long momentId;
    private Long parentCommentId;
    private String text;

    
}
