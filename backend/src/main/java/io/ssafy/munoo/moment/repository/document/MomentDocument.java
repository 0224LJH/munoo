package io.ssafy.munoo.moment.repository.document;

import io.ssafy.munoo.moment.enums.MomentType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.Document;
import org.springframework.data.elasticsearch.annotations.Field;
import org.springframework.data.elasticsearch.annotations.FieldType;
import org.springframework.data.elasticsearch.annotations.Setting;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Setting(replicas = 0)
@Document(indexName = "moments")
public class MomentDocument {

    @Id
    private String id;

    @Field(type = FieldType.Long, index = false, docValues = false)
    private Long momentId;

    @Field(type = FieldType.Text, analyzer = "nori")
    private String title;

    @Field(type = FieldType.Text, analyzer = "nori")
    private String content;

    @Field(type = FieldType.Text, index = false, docValues = false)
    private MomentType type;

    @Field(type = FieldType.Text, index = false, docValues = false)
    private String programName;
}
