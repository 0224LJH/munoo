package io.ssafy.munoo.user.dto;

import io.ssafy.munoo.global.exception.ArgumentException;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class JoinRequestDto {
    private String email;
    private String password;
    private String username;
    private String handle;

    public void validate() {
        Boolean isUsernameInvalid = username != null && (username.trim().length() > 10 || username.trim().length() < 1);
        Boolean isHandleInvalid = handle != null && (handle.trim().length() > 10 || handle.trim().length() < 1);
        Boolean isEmailInvalid = email != null && !(email.contains("@") && email.contains("."));
        Boolean isPasswordInvalid = password != null && (password.trim().length() > 20 || password.trim().length() < 1);

        if (isUsernameInvalid || isHandleInvalid || isEmailInvalid || isPasswordInvalid) {
            throw ArgumentException.ofRequest();
        }
    }
} 