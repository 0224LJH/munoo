package io.ssafy.munoo.user.service;

import io.ssafy.munoo.user.dto.BriefProfileInfoDto;
import io.ssafy.munoo.user.repository.UserSearchRepository;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserSearchService {

    private final UserSearchRepository userSearchRepository;

    public List<BriefProfileInfoDto> searchBriefInfoByHandleOfUser(String keyword, Long userId) {
        Pageable pageable = PageRequest.of(0, 20);
        Page<BriefProfileInfoDto> briefProfileOfFollowing = userSearchRepository.searchHandleIncludingOfFollowing(
                keyword, userId, pageable);

        List<BriefProfileInfoDto> result = new ArrayList<>(briefProfileOfFollowing.getContent());

        int fetchedCount = briefProfileOfFollowing.getNumberOfElements();

        if (fetchedCount < 20) {
            pageable = PageRequest.of(0, 20 - fetchedCount);

            List<Long> excludeIds = new ArrayList<>();
            for (BriefProfileInfoDto dto : briefProfileOfFollowing.getContent()) {
                excludeIds.add(dto.getId());
            }

            Page<BriefProfileInfoDto> briefProfileInfoOfRest = userSearchRepository.searchHandleIncludingAndExcluding(
                    keyword,
                    excludeIds,
                    pageable);

            result.addAll(briefProfileInfoOfRest.getContent());
        }

        return result;
    }

    public Page<BriefProfileInfoDto> searchBriefInfoByUsername(String keyword, Pageable pageable) {
        return userSearchRepository.searchUsernameIncluding(keyword, pageable);
    }

}
