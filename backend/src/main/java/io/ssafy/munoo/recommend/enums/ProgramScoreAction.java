package io.ssafy.munoo.recommend.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ProgramScoreAction {
    SUBSCRIBE(10),
    UNSUBSCRIBE(-10),
    CREATE_TICKET(+8),
    DELETE_TICKET(-8),
    CREATE_MOMENT(5),
    DELETE_MOMENT(-5);

    private final int point;
}
