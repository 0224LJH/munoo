package io.ssafy.munoo.user.dto;

import io.ssafy.munoo.global.exception.ArgumentException;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdatePasswordRequestDto {
    private String originPassword;
    private String newPassword;

    public void validate() {
        if (originPassword == null || newPassword == null) {
            throw ArgumentException.ofRequest();
        }

        Boolean isOriginPasswordInvalid = 
            originPassword.trim().length() > 20 || originPassword.trim().length() < 1;
        Boolean isNewPasswordInvalid = 
            newPassword.trim().length() > 20 || newPassword.trim().length() < 1;

        if (isOriginPasswordInvalid || isNewPasswordInvalid) {
            throw ArgumentException.ofRequest();
        }
    }
}
