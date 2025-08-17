package io.ssafy.munoo.security.dto;

import java.util.Map;

public class KakaoUserInfo implements OAuth2UserInfo {
    private Map<String, Object> attributes;

    public KakaoUserInfo(Map<String, Object> attributes) {
        this.attributes = attributes;
    }

    @Override
    public String getProvider() {
        return "kakao";
    }

    @Override
    public String getProviderId() {
        Object id = attributes.get("id");
        if (id instanceof Long) {
            return String.valueOf((Long) id);
        } else if (id instanceof String) {
            return (String) id;
        } else {
            return String.valueOf(id);
        }
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> getAccountInfoMap(Map<String, Object> map,  String key){
        Object object = map.get(key);

        if(!(object instanceof Map)){
            throw new IllegalArgumentException(String.format("%s is not a map", key));
        }

        return (Map<String, Object>) object;
    }

    @Override
    public String getEmail() {
        Map<String,Object> accountMap = getAccountInfoMap(attributes,"kakao_account");

        return (String) accountMap.get("email");
    }

    @Override
    public String getName() {
        Map<String,Object> accountMap = getAccountInfoMap(attributes,"kakao_account");
        Map<String, Object> profileMap = getAccountInfoMap(accountMap,"profile");

        return (String) profileMap.get("nickname");
    }

    @Override
    public String getImageUrl() {
        Map<String,Object> accountMap = getAccountInfoMap(attributes,"kakao_account");
        Map<String, Object> profileMap = getAccountInfoMap(accountMap,"profile");

        return (String) profileMap.get("profile_image_url");
    }
}
