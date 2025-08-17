package io.ssafy.munoo.program.repository;

import io.ssafy.munoo.program.repository.entity.Program;
import io.ssafy.munoo.program.repository.entity.ProgramArtist;
import io.ssafy.munoo.program.repository.entity.ProgramArtistId;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProgramArtistRepository extends JpaRepository<ProgramArtist,ProgramArtistId> {
    List<ProgramArtist> findByProgram(Optional<Program> program);
}
