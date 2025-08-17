package io.ssafy.munoo.external.kopis.dto;

import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlProperty;
import lombok.Data;

@Data
public class KopisHallSubDto {
    //부속 경기장들에 대한 정보.

    @JacksonXmlProperty(localName = "prfplcnm")
    private String hallName;

    @JacksonXmlProperty(localName = "mt13id")
    private String hallDetailId;

    @JacksonXmlProperty(localName = "seatscale")
    private String seatScale;

    @JacksonXmlProperty(localName = "stageorchat")
    private String stageOrchat;

    @JacksonXmlProperty(localName = "stagepracat")
    private String stagePracat;

    @JacksonXmlProperty(localName = "stagedresat")
    private String stageDresat;

    @JacksonXmlProperty(localName = "stageoutdrat")
    private String stageOutdrat;

    @JacksonXmlProperty(localName = "disabledseatscale")
    private String disabledSeatScale;

    @JacksonXmlProperty(localName = "stagearea")
    private String stageArea;
}