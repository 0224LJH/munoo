package io.ssafy.munoo.user.service;

import org.springframework.stereotype.Service;

import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.recommend.service.RecommendService;
import io.ssafy.munoo.user.repository.ProfileStyleRepository;
import io.ssafy.munoo.user.repository.UserRepository;
import io.ssafy.munoo.user.repository.entity.ProfileStyle;
import io.ssafy.munoo.user.repository.entity.User;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserJoinAfterService {
    private final UserRepository userRepository;
    private final RecommendService recommendService;
    private final ProfileStyleRepository profileStyleRepository;

    public void joinAfter(Long userId){
        User user = userRepository.findById(userId)
                .orElseThrow(ResourceNotFoundException::ofUser);

        ProfileStyle profileStyle = ProfileStyle.builder()
                .user(user)
                .build();

        profileStyleRepository.save(profileStyle);
        recommendService.recommend(userId);
    }
}
