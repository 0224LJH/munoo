package io.ssafy.munoo.hall.repository.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.locationtech.jts.geom.Point;

@Entity
@Data
@Table(name = "halls")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Hall {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "kopis_id")
    private String kopisId;

    private String name;

    @Column(name = "seatscale")
    private Integer seatScale;

    private String address;

    @Column(columnDefinition = "POINT")
    private Point coordinate;

    private boolean nolibang;

    private boolean suyu;

    private boolean parkbarrier;

    private boolean restbarrier;

    private boolean runwbarrier;

    private boolean elevbarrier;

    private boolean parkinglot;


}
