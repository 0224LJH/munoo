package io.ssafy.munoo.program.service;

import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.program.repository.ArtistRepository;
import io.ssafy.munoo.program.repository.entity.Artist;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ArtistService {

    private final ArtistRepository artistRepository;


    public Artist findById(Long artistId) {
        return artistRepository.findById(artistId).orElseThrow(ResourceNotFoundException::ofArtist);
    }
}
