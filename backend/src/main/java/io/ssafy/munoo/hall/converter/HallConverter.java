package io.ssafy.munoo.hall.converter;


import io.ssafy.munoo.external.kopis.dto.KopisHallDto;
import io.ssafy.munoo.hall.repository.entity.Hall;
import lombok.extern.slf4j.Slf4j;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.GeometryFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
@Slf4j
public class HallConverter {

    public Hall convertToEntity(KopisHallDto hall) {
        try {
            return Hall.builder()
                    .kopisId(hall.getHallId())
                    .name(hall.getName())
                    .seatScale(parseSeatScale(hall.getSeatScale()))
                    .address(hall.getAddress())
                    .coordinate(parseCoordinate(hall.getLatitude(), hall.getLongitude()))
                    .nolibang(parseYesNo(hall.getNolibang()))
                    .suyu(parseYesNo(hall.getSuyu()))
                    .parkbarrier(parseYesNo(hall.getParkBarrier()))
                    .runwbarrier(parseYesNo(hall.getRunwBarrier()))
                    .elevbarrier(parseYesNo(hall.getElevBarrier()))
                    .parkinglot(parseYesNo(hall.getParkingLot()))
                    .build();
        } catch (Exception e) {
            log.error("공연시설 엔티티 변환 실패: hallId={}, name={}", hall.getHallId(), hall.getName(), e);
            throw new RuntimeException("공연시설 데이터 변환 실패", e);
        }
    }

    private Integer parseSeatScale(String seatScale) {
        if (!StringUtils.hasText(seatScale)) {
            log.warn("좌석 규모 정보 없음, 기본값 0 사용");
            return 0;
        }

        try {
            String cleanScale = seatScale.replaceAll("[,\\s]", "");
            return Integer.parseInt(cleanScale);
        } catch (NumberFormatException e) {
            log.warn("좌석 규모 파싱 실패: '{}', 기본값 0 사용", seatScale);
            return 0;
        }
    }

    private Point parseCoordinate(String latitude, String longitude) {
        try {
            if (!StringUtils.hasText(latitude) || !StringUtils.hasText(longitude)) {
                log.warn("위치 정보 없음, 기본 좌표 사용");
                return new GeometryFactory().createPoint(new org.locationtech.jts.geom.Coordinate(0.0, 0.0));
            }

            double lat = Double.parseDouble(latitude.trim());
            double lng = Double.parseDouble(longitude.trim());

            if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
                log.warn("잘못된 좌표값: lat={}, lng={}, 기본 좌표 사용", lat, lng);
                return new GeometryFactory().createPoint(new org.locationtech.jts.geom.Coordinate(0.0, 0.0));
            }

            return new GeometryFactory().createPoint(new org.locationtech.jts.geom.Coordinate(lng, lat));
        } catch (NumberFormatException e) {
            log.warn("좌표 파싱 실패: lat='{}', lng='{}', 기본 좌표 사용", latitude, longitude);
            return new GeometryFactory().createPoint(new org.locationtech.jts.geom.Coordinate(0.0, 0.0));
        }
    }

    private boolean parseYesNo(String value) {
        return StringUtils.hasText(value) && "Y".equalsIgnoreCase(value.trim());
    }
}