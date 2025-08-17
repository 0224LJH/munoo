package io.ssafy.munoo.user.dto;

import io.ssafy.munoo.user.repository.entity.User;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExistUserDto {
    private Boolean isExist;
    private String provider;

    public static ExistUserDto of(User user){
        return ExistUserDto.builder()
            .isExist(user != null)
            .provider(user != null ? user.getProvider() : null)
            .build();
    }
}
