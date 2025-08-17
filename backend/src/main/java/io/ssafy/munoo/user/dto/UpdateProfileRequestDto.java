package io.ssafy.munoo.user.dto;

import io.ssafy.munoo.global.exception.ArgumentException;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProfileRequestDto {
    private String username;
    private String handle;
    private String introduction;

    public void validate() {
        Boolean isUsernameInvalid =
                username != null &&
                        (username.trim().length() > 10 || username.trim().isEmpty());
        Boolean isHandleInvalid = handle != null && (handle.trim().length() > 10 || handle.trim().isEmpty());
        Boolean isIntroductionInvalid = introduction != null && (introduction.trim().length() > 100);

        if (isUsernameInvalid || isHandleInvalid || isIntroductionInvalid) {
            throw ArgumentException.ofRequest();
        }
    }
}
