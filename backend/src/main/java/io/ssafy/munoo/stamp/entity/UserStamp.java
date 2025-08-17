package io.ssafy.munoo.stamp.entity;

import io.ssafy.munoo.global.repository.entity.BaseTimeEntity;
import io.ssafy.munoo.user.repository.entity.User;
import jakarta.persistence.*;
import lombok.*;
import lombok.EqualsAndHashCode;

@Entity
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Table(name = "user_stamps")
public class UserStamp extends BaseTimeEntity {
    @EmbeddedId
    private UserStampId userStampId;

    @MapsId("userId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
} 