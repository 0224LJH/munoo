package io.ssafy.munoo.security.dto;

import io.ssafy.munoo.global.exception.ArgumentException;
import io.ssafy.munoo.user.repository.entity.User;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Map;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.oauth2.core.user.OAuth2User;

public class MunooUserDetails implements UserDetails, OAuth2User {
    private User user;
    private Map<String, Object> attributes;

    public MunooUserDetails(User user) {
        this.user = user;
    }

    public MunooUserDetails(User user, Map<String, Object> attributes) {
        this.user = user;
        this.attributes = attributes;
    }

    public static MunooUserDetails ofNativeUser(User user) {
        if (user == null) {
            throw ArgumentException.ofField("user");
        }

        return new MunooUserDetails(user);
    }

    public static MunooUserDetails ofGoogle(User user, Map<String, Object> attributes) {
        if (user == null) {
            throw ArgumentException.ofField("user");
        }

        return new MunooUserDetails(user, attributes);
    }

    public static MunooUserDetails ofKakao(User user, Map<String, Object> attributes) {
        if (user == null) {
            throw ArgumentException.ofField("user");
        }

        return new MunooUserDetails(user, attributes);
    }

    public static MunooUserDetails ofNaver(User user, Map<String, Object> attributes) {
        if (user == null) {
            throw ArgumentException.ofField("user");
        }

        return new MunooUserDetails(user, attributes);
    }

    public User getUser() {
        return this.user;
    }

    @Override
    public Map<String, Object> getAttributes() {
        return attributes;
    }

    @Override
    public String getName() {
        return user.getUsername();
    }

    @Override
    public String getUsername() {
        return user.getEmail();
    }

    @Override
    public String getPassword() {
        return user.getPassword();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        Collection<GrantedAuthority> authorities = new ArrayList<>();

        authorities.add(new SimpleGrantedAuthority(user.getRole().getRole()));

        return authorities;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
