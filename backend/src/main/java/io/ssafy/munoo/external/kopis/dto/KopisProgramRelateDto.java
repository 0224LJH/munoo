package io.ssafy.munoo.external.kopis.dto;

import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlProperty;
import lombok.Data;

@Data
public class KopisProgramRelateDto {

    @JacksonXmlProperty(localName = "relatenm")
    private String relateName;

    @JacksonXmlProperty(localName = "relateurl")
    private String relateUrl;
}