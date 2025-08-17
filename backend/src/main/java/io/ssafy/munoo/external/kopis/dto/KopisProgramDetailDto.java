package io.ssafy.munoo.external.kopis.dto;

import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlElementWrapper;
import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlProperty;
import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlRootElement;
import lombok.Data;
import java.util.List;

@Data
@JacksonXmlRootElement(localName = "db")
public class KopisProgramDetailDto {

    @JacksonXmlProperty(localName = "mt20id")
    private String programId;

    @JacksonXmlProperty(localName = "prfnm")
    private String title;

    @JacksonXmlProperty(localName = "prfpdfrom")
    private String startDate;

    @JacksonXmlProperty(localName = "prfpdto")
    private String endDate;

    @JacksonXmlProperty(localName = "fcltynm")
    private String hallName;

    @JacksonXmlProperty(localName = "prfcast")
    private String cast;

    @JacksonXmlProperty(localName = "prfcrew")
    private String crew;

    @JacksonXmlProperty(localName = "prfruntime")
    private String runtime;

    @JacksonXmlProperty(localName = "prfage")
    private String ageLimit;

    @JacksonXmlProperty(localName = "entrpsnm")
    private String producer;

    @JacksonXmlProperty(localName = "entrpsnmP")
    private String producerP;

    @JacksonXmlProperty(localName = "entrpsnmA")
    private String producerA;

    @JacksonXmlProperty(localName = "entrpsnmH")
    private String producerH;

    @JacksonXmlProperty(localName = "entrpsnmS")
    private String producerS;

    @JacksonXmlProperty(localName = "pcseguidance")
    private String priceGuide;

    @JacksonXmlProperty(localName = "poster")
    private String posterUrl;

    @JacksonXmlProperty(localName = "sty")
    private String story;

    @JacksonXmlProperty(localName = "area")
    private String area;

    @JacksonXmlProperty(localName = "genrenm")
    private String genre;

    @JacksonXmlProperty(localName = "openrun")
    private String openRun;

    @JacksonXmlProperty(localName = "visit")
    private String visit;

    @JacksonXmlProperty(localName = "child")
    private String child;

    @JacksonXmlProperty(localName = "daehakro")
    private String daehakro;

    @JacksonXmlProperty(localName = "festival")
    private String festival;

    @JacksonXmlProperty(localName = "musicallicense")
    private String musicalLicense;

    @JacksonXmlProperty(localName = "musicalcreate")
    private String musicalCreate;

    @JacksonXmlProperty(localName = "updatedate")
    private String updateDate;

    @JacksonXmlProperty(localName = "prfstate")
    private String performanceState;

    // 스타일 이미지 URL 리스트
    @JacksonXmlElementWrapper(localName = "styurls")
    @JacksonXmlProperty(localName = "styurl")
    private List<String> styleUrls;

    @JacksonXmlProperty(localName = "mt10id")
    private String hallId;

    @JacksonXmlProperty(localName = "dtguidance")
    private String timeGuide;

    // 관련 링크 리스트
    @JacksonXmlElementWrapper(localName = "relates")
    @JacksonXmlProperty(localName = "relate")
    private List<KopisProgramRelateDto> relates;
}