package io.ssafy.munoo.external.kopis.dto;

import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlElementWrapper;
import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlProperty;
import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlRootElement;
import lombok.Data;
import java.util.List;

@Data
@JacksonXmlRootElement(localName = "db")
public class KopisHallDto {

    @JacksonXmlProperty(localName = "fcltynm")
    private String name;

    @JacksonXmlProperty(localName = "mt10id")
    private String hallId;

    @JacksonXmlProperty(localName = "mt13cnt")
    private String hallCount;

    @JacksonXmlProperty(localName = "fcltychartr")
    private String facilityType;

    @JacksonXmlProperty(localName = "opende")
    private String openYear;

    @JacksonXmlProperty(localName = "seatscale")
    private String seatScale;

    @JacksonXmlProperty(localName = "telno")
    private String phoneNumber;

    @JacksonXmlProperty(localName = "relateurl")
    private String website;

    @JacksonXmlProperty(localName = "adres")
    private String address;

    @JacksonXmlProperty(localName = "la")
    private String latitude;

    @JacksonXmlProperty(localName = "lo")
    private String longitude;

    @JacksonXmlProperty(localName = "restaurant")
    private String restaurant;

    @JacksonXmlProperty(localName = "cafe")
    private String cafe;

    @JacksonXmlProperty(localName = "store")
    private String store;

    @JacksonXmlProperty(localName = "nolibang")
    private String nolibang;

    @JacksonXmlProperty(localName = "suyu")
    private String suyu;

    @JacksonXmlProperty(localName = "parkbarrier")
    private String parkBarrier;

    @JacksonXmlProperty(localName = "restbarrier")
    private String restBarrier;

    @JacksonXmlProperty(localName = "runwbarrier")
    private String runwBarrier;

    @JacksonXmlProperty(localName = "elevbarrier")
    private String elevBarrier;

    @JacksonXmlProperty(localName = "parkinglot")
    private String parkingLot;

    // mt13s는 필요 없어도 일단 받기
    @JacksonXmlElementWrapper(localName = "mt13s")
    @JacksonXmlProperty(localName = "mt13")
    private List<KopisHallSubDto> hallDetails;
}