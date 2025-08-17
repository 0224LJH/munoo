package io.ssafy.munoo.program.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import io.ssafy.munoo.program.repository.entity.Artist;

public interface ArtistRepository extends JpaRepository<Artist, Long> {
}
