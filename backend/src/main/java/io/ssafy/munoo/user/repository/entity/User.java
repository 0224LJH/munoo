package io.ssafy.munoo.user.repository.entity;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken.Payload;
import io.ssafy.munoo.global.repository.entity.BaseTimeEntity;
import io.ssafy.munoo.security.enums.UserRole;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;
import org.hibernate.proxy.HibernateProxy;

@Entity
@Getter
@Setter
@ToString
@Builder
@Table(name = "users", uniqueConstraints = @UniqueConstraint(columnNames = {
        "provider", "provider_id"
}))
@NoArgsConstructor
@AllArgsConstructor
public class User extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "varchar(10)", nullable = false)
    private String provider;

    @Column(name = "provider_id")
    private String providerId;

    @Column(unique = true)
    private String email;

    private String password;

    private String introduction;

    private String username;

    @Column(unique = true)
    private String handle;

    @Column(name = "profile_url")
    private String profileUrl;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private UserRole role = UserRole.USER;

    public static User ofGoogle(Payload payload, String profileImageUrl) {

        String email = payload.getEmail();
        String name = (String) payload.get("name");
        String sub = payload.getSubject();
        String handle = generateUniqueHandle();

        return User.builder()
                .provider("google")
                .providerId(sub)
                .email(email)
                .username(name)
                .handle(handle)
                .profileUrl(profileImageUrl)
                .role(UserRole.USER)
                .build();
    }

    public static User ofNaver(Map<String, Object> userInfo) {
        String id = (String) userInfo.get("id");
        String email = (String) userInfo.get("email");
        String name = (String) userInfo.get("name");
        String picture = (String) userInfo.get("profile_image");
        String handle = generateUniqueHandle();

        return User.builder()
                .provider("naver")
                .providerId(id)
                .email(email)
                .username(name)
                .handle(handle)
                .profileUrl(picture)
                .role(UserRole.USER)
                .build();
    }

    public static User ofKakao(Map<String, Object> response) {
        String id = String.valueOf(response.get("id"));

        Map<String, Object> kakaoAccount = (Map<String, Object>) response.get("kakao_account");
        String email = (String) kakaoAccount.get("email");

        Map<String, Object> profile = (Map<String, Object>) kakaoAccount.get("profile");
        String username = (String) profile.get("nickname");
        String profileImageUrl = (String) profile.get("profile_image_url");
        String handle = generateUniqueHandle();

        return User.builder()
                .provider("kakao")
                .providerId(id)
                .email(email)
                .username(username)
                .handle(handle)
                .profileUrl(profileImageUrl)
                .role(UserRole.USER)
                .build();
    }

    private static String generateUniqueHandle() {
        StringBuilder baseHandle = new StringBuilder();

        baseHandle.append("user");

        String uuid = UUID.randomUUID().toString().replace("-", "").substring(0, 8);

        baseHandle.append(uuid);

        return baseHandle.toString();
    }

    @Override
    public final boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (o == null) {
            return false;
        }
        Class<?> oEffectiveClass = o instanceof HibernateProxy
                ? ((HibernateProxy) o).getHibernateLazyInitializer().getPersistentClass()
                : o.getClass();
        Class<?> thisEffectiveClass = this instanceof HibernateProxy
                ? ((HibernateProxy) this).getHibernateLazyInitializer().getPersistentClass()
                : this.getClass();
        if (thisEffectiveClass != oEffectiveClass) {
            return false;
        }
        User user = (User) o;
        return getId() != null && Objects.equals(getId(), user.getId());
    }

    @Override
    public final int hashCode() {
        return this instanceof HibernateProxy ? ((HibernateProxy) this).getHibernateLazyInitializer()
                .getPersistentClass()
                .hashCode() : getClass().hashCode();
    }
}
