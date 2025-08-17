package io.ssafy.munoo.security.enums;

import lombok.Getter;

// 이후, 기타 권한이 생기면 추가하기
@Getter
public enum UserRole {
    USER("ROLE_USER", "일반 사용자"),
    UPLOADER("ROLE_UPLOADER", "파일 처리기"),
    ADMIN("ROLE_ADMIN", "관리자");

    private final String role;
    private final String description;

    UserRole(String role, String description) {
        this.role = role;
        this.description = description;
    }
}