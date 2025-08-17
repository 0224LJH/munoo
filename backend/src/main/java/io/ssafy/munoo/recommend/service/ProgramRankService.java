package io.ssafy.munoo.recommend.service;

import io.ssafy.munoo.global.exception.ResourceNotFoundException;
import io.ssafy.munoo.program.repository.ProgramRepository;
import io.ssafy.munoo.program.repository.entity.Program;
import io.ssafy.munoo.recommend.enums.ProgramScoreAction;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProgramRankService {

    private final ProgramRepository programRepository;

    public void updateProgramRankByProgramId(Long programId, ProgramScoreAction action) {
        Program program = programRepository.findById(programId).orElseThrow(ResourceNotFoundException::ofProgram);
        updateProgramRankByProgram(program, action);
    }

    @Transactional
    public void updateProgramRankByProgram(Program program, ProgramScoreAction action) {
        program.setRankPoint(program.getRankPoint() + action.getPoint());
        programRepository.save(program);
    }
}
