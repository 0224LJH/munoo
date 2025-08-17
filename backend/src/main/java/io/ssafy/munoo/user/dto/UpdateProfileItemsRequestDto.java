package io.ssafy.munoo.user.dto;

import java.util.List;

import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProfileItemsRequestDto {
    @NotEmpty(message = "profileItems는 비어있을 수 없습니다.")
    private List<ProfileItemDto> profileItems;
}
