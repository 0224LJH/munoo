package io.ssafy.munoo.program.dto;

import io.ssafy.munoo.program.repository.entity.Program;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ProgramSearchDto {

    public static ProgramSearchDto of(Program program){
        return ProgramSearchDto.builder()
                .id(program.getId())
                .hallName(program.getHall().getName())
                .name(program.getName())
                .startDate(program.getStartDate())
                .endDate(program.getEndDate())
                .address(program.getHall().getAddress())
                .build();
    }


    private Long id;

    private String hallName;

    private String name;

    private LocalDate startDate;

    private LocalDate endDate;

    private String address;


}
