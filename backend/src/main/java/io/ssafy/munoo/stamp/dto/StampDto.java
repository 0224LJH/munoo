package io.ssafy.munoo.stamp.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class StampDto {
    private final Integer id;
    private final String name;
    private final String introduction;
}
