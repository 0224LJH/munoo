package io.ssafy.munoo.user.repository.entity;

import io.ssafy.munoo.global.repository.entity.BaseTimeEntity;
import io.ssafy.munoo.user.dto.ProfileItemDto;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

@EqualsAndHashCode(callSuper = true)
@Entity
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "profile_items")
public class ProfileItem extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(name = "item_type", nullable = false)
    private ProfileItemType itemType;

    @Column(columnDefinition = "TEXT")
    private String content;

    @Column(columnDefinition = "TEXT")
    private String style;

    @Column(name = "img_order", nullable = false)
    private Byte imgOrder;

    public static ProfileItem of(ProfileItemDto profileItemDto, User user){
        return ProfileItem.builder()
            .user(user)
            .itemType(profileItemDto.getItemType())
            .content(profileItemDto.getContent())
            .style(profileItemDto.getStyle())
            .imgOrder(profileItemDto.getImgOrder())
            .build();
    }

    public void update(ProfileItemDto profileItemDto){
        this.content = profileItemDto.getContent();
        this.style = profileItemDto.getStyle();
        this.imgOrder = profileItemDto.getImgOrder();
        this.itemType = profileItemDto.getItemType();
    }
}
