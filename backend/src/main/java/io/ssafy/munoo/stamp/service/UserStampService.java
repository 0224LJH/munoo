package io.ssafy.munoo.stamp.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import io.ssafy.munoo.global.exception.NoAuthorityException;
import io.ssafy.munoo.stamp.dto.StampDto;
import io.ssafy.munoo.stamp.entity.Stamp;
import io.ssafy.munoo.stamp.repository.UserStampRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserStampService {

    private final UserStampRepository userStampRepository;

    public List<StampDto> getUserStamp(Long sessionUserId, Long requesterId) {

        if (!sessionUserId.equals(requesterId)) {
            throw NoAuthorityException.forUser();
        }

        List<String> stampTypes = userStampRepository.findStampTypesByUserId(requesterId);
        
        return stampTypes.stream()
            .map(stampType -> {
                Stamp stamp = Stamp.valueOf(stampType);
                return new StampDto(stamp.getId(), stamp.getName(), stamp.getIntroduction());
            })
            .collect(Collectors.toList());
    }
}
