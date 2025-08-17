package io.ssafy.munoo.security.service;

import java.util.List;
import java.util.UUID;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import io.ssafy.munoo.security.dto.GoogleUserInfo;
import io.ssafy.munoo.security.dto.KakaoUserInfo;
import io.ssafy.munoo.security.dto.MunooUserDetails;
import io.ssafy.munoo.security.dto.NaverUserInfo;
import io.ssafy.munoo.security.dto.OAuth2UserInfo;
import io.ssafy.munoo.security.enums.UserRole;
import io.ssafy.munoo.image.config.ImageCategory;
import io.ssafy.munoo.image.dto.ImageProcessRequestDTO;
import io.ssafy.munoo.image.service.ImageService;
import io.ssafy.munoo.image.source.UrlImageSource;
import io.ssafy.munoo.user.repository.UserRepository;
import io.ssafy.munoo.user.repository.entity.User;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService implements OAuth2UserService<OAuth2UserRequest, OAuth2User> {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ImageService imageService;
    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        DefaultOAuth2UserService delegate = new DefaultOAuth2UserService();
        OAuth2User oAuth2User = delegate.loadUser(userRequest);
        
        String provider = userRequest.getClientRegistration().getRegistrationId();

        OAuth2UserInfo oAuth2UserInfo = null;

        if(provider.equals("google")){
            oAuth2UserInfo = new GoogleUserInfo(oAuth2User.getAttributes());
        } else if(provider.equals("kakao")){
            oAuth2UserInfo = new KakaoUserInfo(oAuth2User.getAttributes());
        } else if(provider.equals("naver")){
            oAuth2UserInfo = new NaverUserInfo(oAuth2User.getAttributes());
        } else {
            throw new OAuth2AuthenticationException("지원하지 않는 provider입니다!");
        }
        
        // 기존 사용자 확인
        User user = userRepository.findByEmail(oAuth2UserInfo.getEmail());

        if (user == null) {
            String profileUrl = null;

            if(oAuth2UserInfo.getImageUrl() != null) {
                ImageProcessRequestDTO imageProcessRequestDTO = 
                    new ImageProcessRequestDTO(List.of(new UrlImageSource(oAuth2UserInfo.getImageUrl())), ImageCategory.PROFILE);
                
                try{
                    profileUrl = imageService.processImage(imageProcessRequestDTO).get().getProcessedImageNames().get(0);
                } catch (Exception e) {
                    throw new RuntimeException("프로필 이미지 처리 중 오류가 발생했습니다. 다시 시도해주세요");
                }
            }

            user = User.builder()
                .email(oAuth2UserInfo.getEmail())
                .username(oAuth2UserInfo.getName())
                .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                .provider(provider)
                .providerId(oAuth2UserInfo.getProviderId())
                .role(UserRole.USER)
                .profileUrl(profileUrl)
                .build();

            userRepository.save(user);
        }
        // 이미 존재하는 사용자면 아무 일 없이 넘어가기

        if(!user.getProvider().equals(provider)){
            throw new OAuth2AuthenticationException(new OAuth2Error("1L","다른 방식으로 가입된 이메일입니다.",""));
        }

        MunooUserDetails munooUserDetails = null;
        
        if(provider.equals("google")){
            munooUserDetails = MunooUserDetails.ofGoogle(user, oAuth2User.getAttributes());
        } else if(provider.equals("kakao")){
            munooUserDetails = MunooUserDetails.ofKakao(user, oAuth2User.getAttributes());
        } else if(provider.equals("naver")){
            munooUserDetails = MunooUserDetails.ofNaver(user, oAuth2User.getAttributes());
        } else {
            throw new OAuth2AuthenticationException("구글, 카카오, 네이버만 지원함!");
        }
        
        return munooUserDetails;
    }
}
