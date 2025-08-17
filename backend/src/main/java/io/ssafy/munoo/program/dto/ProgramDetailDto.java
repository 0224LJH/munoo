package io.ssafy.munoo.program.dto;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProgramDetailDto {

    public static ProgramDetailDto of(ProgramDto programDto,List<ProgramArtistDto> artists , InformationImagesDto infoImages){
        return ProgramDetailDto.builder()
                .programDto(programDto)
                .artists(artists)
                .infoImages(infoImages)
                .build();
    }


    private ProgramDto programDto;
    private List<ProgramArtistDto> artists;
    private InformationImagesDto infoImages;
}
