package io.ssafy.munoo.hall.dto;

import io.ssafy.munoo.hall.repository.entity.Hall;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HallDto {

    public static HallDto of(Hall hall) {

        return HallDto.builder()
                .kospiId(hall.getKopisId())
                .name(hall.getName())
                .seatScale(hall.getSeatScale())
                .latitude(hall.getCoordinate().getY())
                .longitude(hall.getCoordinate().getX())
                .address(hall.getAddress())
                .nolibang(hall.isNolibang())
                .suyu(hall.isSuyu())
                .parkbarrier(hall.isParkbarrier())
                .restbarrier(hall.isRestbarrier())
                .runwbarrier(hall.isRunwbarrier())
                .elevbarrier(hall.isElevbarrier())
                .parkinglot(hall.isParkinglot())
                .build();
    }

    private String kospiId;

    private String name;

    private int seatScale;

    private double latitude;

    private double longitude;

    private String address;

    private boolean nolibang;

    private boolean suyu;

    private boolean parkbarrier;

    private boolean restbarrier;

    private boolean runwbarrier;

    private boolean elevbarrier;

    private boolean parkinglot;

}
