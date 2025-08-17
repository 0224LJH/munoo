package io.ssafy.munoo.stamp.entity;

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
public class UserStampId {
    @Column(name = "user_id")
    private Long userId;

    @Column(name = "stamp_type")
    private String stampType;
}
