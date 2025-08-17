package io.ssafy.munoo.ranking.enums;


import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum ScoreAction {
    VIEW(5),
    COMMENT(10),
    DELETE_COMMENT(-10),
    LIKE(15),
    UNLIKE(-15),
    EDIT(-30),
    COMMENT_LIKE(7),
    COMMENT_UNLIKE(-7);

    private final int point;
}
