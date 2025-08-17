package io.ssafy.munoo.recommend.repository;

import io.ssafy.munoo.recommend.repository.entity.ProgramRecommend;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.sql.Types;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.BatchPreparedStatementSetter;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class JdbcTemplateRepository {
    private final JdbcTemplate jdbcTemplate;

    private final String INSERT_OR_UPDATE_PROGRAM_RECOMMEND = """
                INSERT INTO program_recommend
                (user_id, program_id, followee_point, follower_point, program_group_point, program_rank, seat_scale_point, total_point)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                  followee_point = VALUES(followee_point),
                  follower_point = VALUES(follower_point),
                  program_group_point = VALUES(program_group_point),
                  program_rank = VALUES(program_rank),
                  seat_scale_point = VALUES(seat_scale_point),
                  total_point = VALUES(total_point)
            """;

    public void saveProgramRecommends(List<ProgramRecommend> programRecommends) {
        jdbcTemplate.batchUpdate(INSERT_OR_UPDATE_PROGRAM_RECOMMEND, new BatchPreparedStatementSetter() {
            @Override
            public void setValues(PreparedStatement ps, int i) throws SQLException {
                ProgramRecommend pr = programRecommends.get(i);
                ps.setLong(1, pr.getUser().getId());
                ps.setLong(2, pr.getProgram().getId());
                ps.setObject(3, pr.getFolloweePoint(), Types.INTEGER);
                ps.setObject(4, pr.getFollowerPoint(), Types.INTEGER);
                ps.setObject(5, pr.getProgramGroupPoint(), Types.INTEGER);
                ps.setObject(6, pr.getProgramRank(), Types.INTEGER);
                ps.setObject(7, pr.getSeatScalePoint(), Types.FLOAT);
                ps.setObject(8, pr.getTotalPoint(), Types.FLOAT);
            }

            @Override
            public int getBatchSize() {
                return programRecommends.size();
            }
        });
    }
}
