package io.ssafy.munoo.stamp.enums;

public enum ProgramGroupType {
    DRAMA(1L, "연극"),
    DANCE_WESTERN(2L, "무용(서양/한국무용)"),
    DANCE_POPULAR(3L, "대중무용"),
    MUSIC_CLASSICAL(4L, "서양음악(클래식)"),
    MUSIC_KOREAN(5L, "한국음악(국악)"),
    MUSIC_POPULAR(6L, "대중음악"),
    COMPLEX(7L, "복합"),
    CIRCUS_MAGIC(8L, "서커스/마술"),
    MUSICAL(9L, "뮤지컬"),
    NONE(10L, "없음");
    
    private final Long id;
    private final String koreanName;
    
    ProgramGroupType(Long id, String koreanName) {
        this.id = id;
        this.koreanName = koreanName;
    }
    
    public Long getId() {
        return id;
    }
    
    public String getKoreanName() {
        return koreanName;
    }
    
    public static ProgramGroupType fromId(Long id) {
        for (ProgramGroupType type : values()) {
            if (type.id.equals(id)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Invalid ProgramGroupType id: " + id);
    }
    
    public static ProgramGroupType fromKoreanName(String koreanName) {
        for (ProgramGroupType type : values()) {
            if (type.koreanName.equals(koreanName)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Invalid ProgramGroupType korean name: " + koreanName);
    }
} 