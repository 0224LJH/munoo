package io.ssafy.munoo.recommend.repository.entity;

import io.ssafy.munoo.program.repository.entity.Program;
import io.ssafy.munoo.recommend.dto.RecommendPointDto;
import io.ssafy.munoo.user.repository.entity.User;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


@Entity
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProgramRecommend {
    @EmbeddedId
    private ProgramRecommendId id;

    @MapsId("userId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @MapsId("programId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "program_id", nullable = false)
    private Program program;

    private Integer programRank;
    private Float seatScalePoint;
    private Integer followeePoint;
    private Integer followerPoint;
    private Integer programGroupPoint;
    private Float totalPoint;

    public static ProgramRecommend of(User user, Program program, RecommendPointDto point) {
        Float totalPoint = calculateTotalPoint(point);

        return ProgramRecommend.builder()
                .id(new ProgramRecommendId(user.getId(), program.getId()))
                .user(user)
                .program(program)
                .programRank(point.getProgramRankPoint())
                .seatScalePoint(point.getSeatScalePoint())
                .followeePoint(point.getFolloweePoint())
                .followerPoint(point.getFollowerPoint())
                .programGroupPoint(point.getProgramGroupPoint())
                .totalPoint(totalPoint)
                .build();
    }

    private static Float calculateTotalPoint(RecommendPointDto point) {
        float rank = point.getProgramRankPoint() == null ? 0f : point.getProgramRankPoint() * 0.5f;
        float seat = point.getSeatScalePoint() == null ? 0f : point.getSeatScalePoint();
        int followee = point.getFolloweePoint() == null ? 0 : point.getFolloweePoint();
        int follower = point.getFollowerPoint() == null ? 0 : point.getFollowerPoint();
        float follow = (float) Math.sqrt(followee * 3 + follower);
        float group = point.getProgramGroupPoint() == null ? 0f : point.getProgramGroupPoint() * 0.5f;
        return rank + seat + follow + group;
    }
}
