package io.ssafy.munoo.auth.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken.Payload;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import io.ssafy.munoo.user.repository.UserRepository;
import io.ssafy.munoo.user.repository.entity.ProfileStyle;
import io.ssafy.munoo.user.repository.entity.User;
import io.ssafy.munoo.image.service.ImageService;
import io.ssafy.munoo.user.service.ProfileService;
import io.ssafy.munoo.user.service.UserJoinAfterService;
import io.ssafy.munoo.user.repository.ProfileStyleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.client.RestTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import io.ssafy.munoo.auth.dto.OauthLoginRequestDto;
import io.ssafy.munoo.global.exception.image.ImageException;
import io.ssafy.munoo.auth.dto.LoginResponseDto;
import io.ssafy.munoo.security.dto.MunooUserDetails;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import io.ssafy.munoo.image.dto.ImageProcessRequestDTO;
import io.ssafy.munoo.image.config.ImageCategory;
import io.ssafy.munoo.image.source.UrlImageSource;
import io.ssafy.munoo.recommend.service.RecommendService;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Collections;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RestTemplate restTemplate;
    private final ImageService imageService;
    private final UserJoinAfterService userJoinAfterService;

    @Value("${spring.security.oauth2.client.registration.google.client-id}")
    private String googleClientId;
    
    @Value("${spring.security.oauth2.client.registration.naver.client-id}")
    private String naverClientId;
    
    @Value("${spring.security.oauth2.client.registration.naver.client-secret}")
    private String naverClientSecret;
    
    @Value("${spring.security.oauth2.client.registration.kakao.client-id}")
    private String kakaoClientId;
    
    @Value("${spring.security.oauth2.client.registration.kakao.client-secret}")
    private String kakaoClientSecret;

    @Transactional
    public LoginResponseDto handleOauthLogin(OauthLoginRequestDto request, HttpServletRequest httpServletRequest) {
        
        MunooUserDetails userDetails = loginByProvider(request);

        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
            userDetails, null, userDetails.getAuthorities());

        SecurityContextHolder.getContext().setAuthentication(auth);

        HttpSession session = httpServletRequest.getSession(true);
        session.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, SecurityContextHolder.getContext());

        LoginResponseDto response = LoginResponseDto.builder()
            .userId(userDetails.getUser().getId())
            .loginTime(LocalDateTime.now())
            .build();

        return response;
    }

    private MunooUserDetails loginByProvider(OauthLoginRequestDto request) {
        MunooUserDetails userDetails = null;
        
        User loginUser = null;

        if(request.getProvider().equals("google")){
            loginUser = handleGoogleOAuth(request);
            userDetails = MunooUserDetails.ofGoogle(loginUser, null);
        } else if(request.getProvider().equals("kakao")){
            loginUser = handleKakaoOAuth(request);
            userDetails = MunooUserDetails.ofKakao(loginUser, null);
        } else if(request.getProvider().equals("naver")){
            loginUser = handleNaverOAuth(request);
            userDetails = MunooUserDetails.ofNaver(loginUser, null);
        } else {
            throw new IllegalArgumentException("지원하지 않는 provider입니다.");
        }

        return userDetails;
    }

    private User handleGoogleOAuth(OauthLoginRequestDto request) {
        try {
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), new GsonFactory())
                    .setAudience(Collections.singletonList(googleClientId))
                    .build();
            
            GoogleIdToken idToken = verifier.verify(request.getCode());
            if (idToken == null) {
                throw new RuntimeException("유효하지 않은 ID Token입니다.");
            }
            
            Payload payload = idToken.getPayload();
            String email = payload.getEmail();

            // 기존 사용자 확인 (이메일로 조회)
            User loginUser = userRepository.findByEmail(email);
            
            if (loginUser == null) {
                try{
                    String originImageUrl = (String) payload.get("picture");

                    // 이미지 처리
                    ImageProcessRequestDTO imageProcessRequestDTO = 
                        new ImageProcessRequestDTO(List.of(new UrlImageSource(originImageUrl)), ImageCategory.PROFILE);
                    
                    String imageUrl = imageService.processImage(imageProcessRequestDTO).get().getProcessedImageNames().get(0);
    
                    User newUser = User.ofGoogle(payload, imageUrl);

                    userRepository.save(newUser);

                    userJoinAfterService.joinAfter(newUser.getId());

                    loginUser = newUser;
                } catch (Exception e) {
                    throw ImageException.failToProcessImage();
                }
            }
            
            return loginUser;
        } catch (GeneralSecurityException | IOException e) {
            throw new RuntimeException("Google OAuth 토큰 검증에 실패했습니다: " + e.getMessage());
        }
    }
    
    private User handleNaverOAuth(OauthLoginRequestDto request) {
        // 1. code -> access Token 요청

        String tokenUrl = "https://nid.naver.com/oauth2.0/token";
        String tokenParams = String.format(
            "grant_type=authorization_code&client_id=%s&client_secret=%s&code=%s",
            naverClientId, naverClientSecret, request.getCode()
        );

        String accessToken = getAccessToken(tokenUrl, tokenParams);

        // 2. Access Token으로 사용자 정보 요청
        String userInfoUrl = "https://openapi.naver.com/v1/nid/me";
        Map<String, Object> userInfoResponse = getUserInfoResponse(userInfoUrl, accessToken);
        Map<String, Object> userInfo = (Map<String, Object>) userInfoResponse.get("response");
        
        String email = (String) userInfo.get("email");
        
        // 기존 사용자 확인 (이메일로 조회)
        User loginUser = userRepository.findByEmail(email);
        
        if (loginUser == null) {
            User newUser = User.ofNaver(userInfo);
            userRepository.save(newUser);
            userJoinAfterService.joinAfter(newUser.getId());
            loginUser = newUser;
        }
        
        return loginUser;
    }

    private User handleKakaoOAuth(OauthLoginRequestDto request) {
        // 1. Authorization Code로 Access Token 요청
        String tokenUrl = "https://kauth.kakao.com/oauth/token";
        String tokenParams = String.format(
            "grant_type=authorization_code&client_id=%s&client_secret=%s&code=%s",
            kakaoClientId, kakaoClientSecret, request.getCode()
        );

        String accessToken = getAccessToken(tokenUrl, tokenParams);

        // 2. Access Token으로 사용자 정보 요청
        String userInfoUrl = "https://kapi.kakao.com/v2/user/me";
        Map<String, Object> userInfoResponse = getUserInfoResponse(userInfoUrl, accessToken);
        
        Map<String, Object> kakaoAccount = (Map<String, Object>) userInfoResponse.get("kakao_account");
        String email = (String) kakaoAccount.get("email");
        
        // 기존 사용자 확인 (이메일로 조회)
        User loginUser = userRepository.findByEmail(email);
        
        if (loginUser == null) {
            User newUser = User.ofKakao(userInfoResponse);
            userRepository.save(newUser);
            userJoinAfterService.joinAfter(newUser.getId());
            loginUser = newUser;
        }
        
        return loginUser;
    }

    private String getAccessToken(String tokenUrl, String tokenParams){
        HttpHeaders headers = new HttpHeaders();
        headers.set("Content-Type", "application/x-www-form-urlencoded");
        
        HttpEntity<String> tokenRequest = new HttpEntity<>(tokenParams, headers);
        ResponseEntity<Map> tokenResponse = restTemplate.exchange(
            tokenUrl, HttpMethod.POST, tokenRequest, Map.class
        );

        Map<String, Object> tokenData = tokenResponse.getBody();
        String accessToken = (String) tokenData.get("access_token");

        return accessToken;
    }

    private Map<String, Object> getUserInfoResponse(String userInfoUrl, String accessToken){
        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Bearer " + accessToken);

        HttpEntity<String> userInfoRequest = new HttpEntity<>(headers);
        ResponseEntity<Map> userInfoResponse = restTemplate.exchange(
            userInfoUrl, HttpMethod.GET, userInfoRequest, Map.class
        );

        Map<String, Object> responseBody = userInfoResponse.getBody();
        return responseBody;
    }
} 