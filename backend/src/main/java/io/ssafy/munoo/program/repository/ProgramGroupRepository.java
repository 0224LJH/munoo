package io.ssafy.munoo.program.repository;

import io.ssafy.munoo.stamp.enums.ProgramGroupType;
import io.ssafy.munoo.program.repository.entity.ProgramGroup;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProgramGroupRepository extends JpaRepository<ProgramGroup,Long> {
    ProgramGroup getReferenceByType(ProgramGroupType type);
}
