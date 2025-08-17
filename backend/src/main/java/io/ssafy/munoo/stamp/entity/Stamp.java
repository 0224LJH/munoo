package io.ssafy.munoo.stamp.entity;

import io.ssafy.munoo.stamp.enums.ProgramGroupType;
import lombok.Getter;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Getter
public enum Stamp {
    // CREATE_MOMENT 업적들
    FIRST_MOMENT(1, "지금 이 순간", "첫 모멘트 1개 이상 생성", ActionType.CREATE_MOMENT, ProgramGroupType.NONE, 0, 1),
    MOMENT_COLLECTOR(2, "순간 수집가", "모멘트 10개 이상 생성", ActionType.CREATE_MOMENT, ProgramGroupType.NONE, 0, 10),
    MOMENT_BILLIONAIRE(3, "순간 재벌", "모멘트 50개 이상 생성", ActionType.CREATE_MOMENT, ProgramGroupType.NONE, 0, 50),
    
    // CREATE_COMMENT 업적들
    FIRST_COMMENT(4, "선플 첫 걸음", "첫 댓글 1개 이상 작성", ActionType.CREATE_COMMENT, ProgramGroupType.NONE, 0, 1),
    SMALL_TALK_MASTER(5, "스몰토크 달인", "댓글 10개 이상 작성", ActionType.CREATE_COMMENT, ProgramGroupType.NONE, 0, 10),
    INTIMACY_MASTER(6, "내적친밀감 마스터", "댓글 50개 이상 작성", ActionType.CREATE_COMMENT, ProgramGroupType.NONE, 0, 50),
    
    // GET_MOMENT_LIKE 업적들
    FIRST_MOMENT_LIKE(7, "첫 좋아요 감삼다", "게시글 좋아요 1개 이상 받음", ActionType.GET_MOMENT_LIKE, ProgramGroupType.NONE, 0, 1),
    TEN_MOMENT_LIKES(8, "십좋아", "게시글 좋아요 10개 이상 받음", ActionType.GET_MOMENT_LIKE, ProgramGroupType.NONE, 0, 10),
    HIT_MOMENT(9, "omg a hit moment", "게시글 좋아요 50개 이상 받음", ActionType.GET_MOMENT_LIKE, ProgramGroupType.NONE, 0, 50),
    
    // GIVE_MOMENT_LIKE 업적들
    FIRST_GIVE_LIKE(10, "공감합니다", "게시글 좋아요 1개 이상 줌", ActionType.GIVE_MOMENT_LIKE, ProgramGroupType.NONE, 0, 1),
    LIKE_COMMUNICATION(11, "좋아요도 소통이다", "게시글 좋아요 10개 이상 줌", ActionType.GIVE_MOMENT_LIKE, ProgramGroupType.NONE, 0, 10),
    LIGHT_AND_SALT(12, "문우계의 빛과 소금", "게시글좋아요 50개 이상 줌", ActionType.GIVE_MOMENT_LIKE, ProgramGroupType.NONE, 0, 50),
    
    // GET_COMMENT_LIKE 업적들
    FIRST_COMMENT_LIKE(13, "좋아요…라고 했다", "댓글 좋아요 1개 이상 받음", ActionType.GET_COMMENT_LIKE, ProgramGroupType.NONE, 0, 1),
    TEN_COMMENT_LIKES(14, "(수정)좋아요 10회!! 정말 감사합니다ㅜㅜ", "댓글 좋아요 10개 이상 받음", ActionType.GET_COMMENT_LIKE, ProgramGroupType.NONE, 0, 10),
    HIT_COMMENT(15, "omg a hit comment", "댓글 좋아요 50개 이상 받음", ActionType.GET_COMMENT_LIKE, ProgramGroupType.NONE, 0, 50),
    
    // GIVE_COMMENT_LIKE 업적들
    FIRST_GIVE_COMMENT_LIKE(16, "좋아요는 눌렀어 다들 웃긴 거 같아서", "댓글 좋아요 1개 이상 줌", ActionType.GIVE_COMMENT_LIKE, ProgramGroupType.NONE, 0, 1),
    POSITIVE_AGAIN(17, "긍정 또 긍정", "댓글 좋아요 10개 이상 줌", ActionType.GIVE_COMMENT_LIKE, ProgramGroupType.NONE, 0, 10),
    FLIRTING_MASTER(18, "좋아요 플러팅 달인", "댓글 좋아요 50개 이상 줌", ActionType.GIVE_COMMENT_LIKE, ProgramGroupType.NONE, 0, 50),
    
    // GET_FOLLOW 업적들
    FIRST_FOLLOWERS(19, "나를 따르라", " 팔로워 수 10명 이상", ActionType.GET_FOLLOW, ProgramGroupType.NONE, 0, 10),
    MUNFLUENCER(20, "문플루언서", "팔로워 수 50명 이상", ActionType.GET_FOLLOW, ProgramGroupType.NONE, 0, 50),
    
    // GIVE_FOLLOW 업적들
    FIRST_FOLLOWING(21, "구독깅", "팔로잉잉 수 10명 이상", ActionType.GIVE_FOLLOW, ProgramGroupType.NONE, 0, 10),
    GOOD_SUBSCRIBER(22, "선량한 구독계입니다", "팔로잉 수 50명 이상", ActionType.GIVE_FOLLOW, ProgramGroupType.NONE, 0, 50),
    
    // SUBSCRIBE_PROGRAM 업적들
    REAL_LIFE_AVOIDER(23, "현생 비켜", "활성화된 프로그램 3개 이상 구독", ActionType.SUBSCRIBE_PROGRAM, ProgramGroupType.NONE, 0, 3),
    WHAT_IS_REAL_LIFE(24, "현생이 뭔데", "활성화된 프로그램 7개 이상 구독", ActionType.SUBSCRIBE_PROGRAM, ProgramGroupType.NONE, 0, 7),
    TIME_TURNER_TRAINEE(25, "타임터너 연습생", "활성화된 프로그램 15개 이상 구독", ActionType.SUBSCRIBE_PROGRAM, ProgramGroupType.NONE, 0, 15),
    
    // CREATE_TICKET 업적들 (PERIOD - WEEK)
    ACTRESS_QUESTION(26, "누나 혹시 배우에요?", "1주 동안 뮤지컬의 티켓 3회 이상 발권", ActionType.CREATE_TICKET_PERIOD, ProgramGroupType.MUSICAL, 7, 3),
    
    // CREATE_TICKET 업적들 (DRAMA)
    DRAMA_NEWBIE(27, "연극 뉴비", "연극 티켓 1회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.DRAMA, 0, 1),
    DAEHAKRO_GHOST(28, "대학로 지박령", "연극 티켓 10회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.DRAMA, 0, 10),
    UNDERSTUDY(29, "언더스터디", "연극 티켓 50회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.DRAMA, 0, 50),
    
    // CREATE_TICKET 업적들 (MUSICAL)
    MUSICAL_NEWBIE(30, "뮤지컬 뉴비", "뮤지컬 티켓 1회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.MUSICAL, 0, 1),
    MUSICAL_FAN(31, "뮤덕이 돼", "뮤지컬 티켓 10회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.MUSICAL, 0, 10),
    
    // CREATE_TICKET 업적들 (MUSIC_CLASSICAL)
    CLASSICAL_NEWBIE(32, "클래식 뉴비", "클래식 티켓 1회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.MUSIC_CLASSICAL, 0, 1),
    CLASSICAL_FAN(33, "고전파", "클래식 티켓 10회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.MUSIC_CLASSICAL, 0, 10),
    
    // CREATE_TICKET 업적들 (MUSIC_KOREAN)
    KOREAN_MUSIC_NEWBIE(34, "국악 뉴비", "국악 티켓 1회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.MUSIC_KOREAN, 0, 1),
    CULTURAL_HERITAGE(35, "예비인간문화재", "국악 티켓 10회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.MUSIC_KOREAN, 0, 10),
    
    // CREATE_TICKET 업적들 (DANCE_WESTERN)
    DANCE_NEWBIE(36, "무용 뉴비", "무용 티켓 1회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.DANCE_WESTERN, 0, 1),
    DANCE_COMPANY(37, "무용단", "무용 티켓 10회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.DANCE_WESTERN, 0, 10),
    
    // CREATE_TICKET 업적들 (CIRCUS_MAGIC)
    MUGGLE(38, "머글", "서커스/마술 티켓 1회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.CIRCUS_MAGIC, 0, 1),
    ITS_SHOW_TIME(39, "잇츠쇼타임", "서커스/마술 티켓 10회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.CIRCUS_MAGIC, 0, 10),
    
    // CREATE_TICKET 업적들 (MUSIC_POPULAR)
    YOUNG_PEOPLE_TREND(40, "요즘 젊은이들 사이에선 이런 게 유행인가?", "뮤직 티켓 1회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.MUSIC_POPULAR, 0, 1),
    MUSIC_IS_MY_LIFE(41, "뮤직 이즈 마이 라이프", "뮤직 티켓 10회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.MUSIC_POPULAR, 0, 10),
    
    // CREATE_TICKET 업적들 (DANCE_POPULAR)
    FESTIVAL_NEWBIE(42, "페스티벌 뉴비", "페스티벌 티켓 1회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.DANCE_POPULAR, 0, 1),
    BRACELET_COLLECTOR(43, "팔찌 컬렉터", "페스티벌 티켓켓 10회 이상 발권", ActionType.CREATE_TICKET, ProgramGroupType.DANCE_POPULAR, 0, 10),
    
    // CREATE_TICKET 업적들 (REVIEW)
    AMAZING(44, "…짱!", "리뷰 15자 이하 작성", ActionType.CREATE_TICKET_REVIEW, ProgramGroupType.NONE, 0, 15),
    TODAY_WAS_AMAZING(45, "오늘 개쩔었어요", "리뷰 300자 이상상 작성", ActionType.CREATE_TICKET_REVIEW, ProgramGroupType.NONE, 0, 300),
    CULTURE_CRITIC(46, "문화평론가", "리뷰 500자 이상 작성", ActionType.CREATE_TICKET_REVIEW, ProgramGroupType.NONE, 0, 500),
    
    // CREATE_TICKET 업적들 (PERIOD - MONTH)
    MOON_RISING(47, "달이 차오른다 가자", "한 달 동안 발권 4회 이상", ActionType.CREATE_TICKET_PERIOD, ProgramGroupType.NONE, 30, 4),
    
    // CREATE_TICKET 업적들 (SEASON)
    // 계절별 업적들 (봄 - eventPeriod: 1)
    SPRING_TICKET(48, "벚꽃엔딩", "봄(3~5월) 발권 1회 이상", ActionType.CREATE_TICKET_SEASON, ProgramGroupType.NONE, 1, 1),
    // 계절별 업적들 (여름 - eventPeriod: 2)
    SUMMER_TICKET(49, "한 여름밤의 티켓", "여름(6~8)월에 발권 1회 이상", ActionType.CREATE_TICKET_SEASON, ProgramGroupType.NONE, 2, 1),
    // 계절별 업적들 (가을 - eventPeriod: 3)
    AUTUMN_TICKET(50, "우째도 가을에 공연하네", "가을(9~11)월에 발권 1회 이상", ActionType.CREATE_TICKET_SEASON, ProgramGroupType.NONE, 3, 1),
    // 계절별 업적들 (겨울 - eventPeriod: 4)
    WINTER_TICKET(51, "얼어붙은 아스팔트 도시 위로", "겨울(12~2)월에 발권 1회 이상", ActionType.CREATE_TICKET_SEASON, ProgramGroupType.NONE, 4, 1),

    // CREATE_TICKET 업적들 (LOCATION)
    OVER_THE_MOUNTAIN_AND_WATER(52, "산 넘고, 물 건너", "위치가 읍/면/리 단위에 있는 공연장 참석", ActionType.CREATE_TICKET_RURAL, ProgramGroupType.NONE, 0, 1),
    
    // CREATE_TICKET 업적들 (HALL)
    HOMING_INSTINCT(53, "회귀본능", "같은 공연장에 3회 이상 참석", ActionType.CREATE_TICKET_SAME_HALL, ProgramGroupType.NONE, 0, 3),
    
    // CREATE_TICKET 업적들 (PERIOD - WEEK)
    PERFACT_ATTENDANCE(54, "개근상", "1주 동안 같은 공연의 티켓 다른 날짜에 3회 이상 발권", ActionType.CREATE_TICKET_PERIOD, ProgramGroupType.MUSICAL, 7, 3);

    private final Integer id;
    private final String name;
    private final String introduction;
    private final ActionType actionType;
    private final ProgramGroupType programGroupType;
    private final Integer eventPeriod;
    private final Integer goal;
    
    Stamp(Integer id, String name, String introduction, ActionType actionType, ProgramGroupType programGroupType, Integer eventPeriod, Integer goal) {
        this.id = id;
        this.name = name;
        this.introduction = introduction;
        this.actionType = actionType;
        this.programGroupType = programGroupType;
        this.eventPeriod = eventPeriod;
        this.goal = goal;
    }
    
    // 유틸리티 메서드들
    public static List<Stamp> findByActionType(ActionType actionType) {
        return Arrays.stream(values())
            .filter(stamp -> stamp.actionType == actionType)
            .collect(Collectors.toList());
    }
    
    public static List<Stamp> findByProgramGroupType(ProgramGroupType programGroupType) {
        return Arrays.stream(values())
            .filter(stamp -> stamp.programGroupType == programGroupType)
            .collect(Collectors.toList());
    }

    public static List<Stamp> findByActionTypeAndProgramGroupType(ActionType actionType, ProgramGroupType programGroupType) {
        return Arrays.stream(values())
            .filter(stamp -> stamp.actionType == actionType && stamp.programGroupType == programGroupType)
            .collect(Collectors.toList());
    }
    
    public static List<Stamp> findByEventPeriod(Integer eventPeriod) {
        return Arrays.stream(values())
            .filter(stamp -> stamp.eventPeriod.equals(eventPeriod))
            .collect(Collectors.toList());
    }
    
    public static List<Stamp> findByActionTypeAndEventPeriod(ActionType actionType, Integer eventPeriod) {
        return Arrays.stream(values())
            .filter(stamp -> stamp.actionType == actionType && stamp.eventPeriod.equals(eventPeriod))
            .collect(Collectors.toList());
    }
}
