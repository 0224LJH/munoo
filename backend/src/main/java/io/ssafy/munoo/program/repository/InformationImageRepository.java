package io.ssafy.munoo.program.repository;

import io.ssafy.munoo.program.repository.entity.InformationImage;
import io.ssafy.munoo.program.repository.entity.Program;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InformationImageRepository extends JpaRepository<InformationImage,Long> {
    List<InformationImage> findByProgram(Optional<Program> program);
}
