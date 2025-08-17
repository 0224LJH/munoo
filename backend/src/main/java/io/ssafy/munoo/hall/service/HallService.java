package io.ssafy.munoo.hall.service;

import io.ssafy.munoo.global.exception.ArgumentException;
import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.hall.dto.HallDto;
import io.ssafy.munoo.hall.repository.HallRepository;
import io.ssafy.munoo.hall.repository.entity.Hall;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class HallService {

    private final HallRepository hallRepository;

    public HallDto findHallByHallKopisId(String hallKopisId) {
        if (hallKopisId == null || hallKopisId.isBlank()) {
            throw ArgumentException.ofField("hallKopisId");
        }

        Hall hall = hallRepository.findHallByKopisId(hallKopisId)
                .orElseThrow(ResourceNotFoundException::ofHall);

        return HallDto.of(hall);
    }

}
