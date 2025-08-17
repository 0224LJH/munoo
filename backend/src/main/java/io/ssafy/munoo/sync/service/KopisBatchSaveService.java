package io.ssafy.munoo.sync.service;

import io.ssafy.munoo.hall.repository.HallRepository;
import io.ssafy.munoo.hall.repository.entity.Hall;
import io.ssafy.munoo.program.repository.InformationImageRepository;
import io.ssafy.munoo.program.repository.ProgramRepository;
import io.ssafy.munoo.program.repository.entity.InformationImage;
import io.ssafy.munoo.program.repository.entity.Program;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Slf4j
@Transactional
@RequiredArgsConstructor
public class KopisBatchSaveService {

    private final InformationImageRepository informationImageRepository;
    private final ProgramRepository programRepository;
    private final HallRepository hallRepository;



    public void savePrograms(List<Program> programs) {
        programRepository.saveAll(programs);
        log.debug("프로그램 배치 저장 성공: {}개", programs.size());
    }

    public void saveHalls(List<Hall> halls) {
        hallRepository.saveAll(halls);
        log.debug("홀 배치 저장 성공: {}개", halls.size());
    }

    public void saveInformationImages(List<InformationImage> images) {
        informationImageRepository.saveAll(images);
        log.debug("정보 이미지 배치 저장 성공: {}개", images.size());
    }

}