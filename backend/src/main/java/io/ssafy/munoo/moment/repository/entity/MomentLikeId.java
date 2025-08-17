package io.ssafy.munoo.moment.repository.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Embeddable
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MomentLikeId {

    @Column(name = "moment_id")
    private Long momentId;

    @Column(name = "user_id")
    private Long userId;
}
