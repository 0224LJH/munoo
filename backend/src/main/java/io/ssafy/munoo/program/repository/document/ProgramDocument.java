package io.ssafy.munoo.program.repository.document;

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
@Document(indexName = "programs")
public class ProgramDocument {

    @Id
    private String id;

    @Field(type = FieldType.Long, index = false, docValues = false)
    private Long programId;

    @Field(type = FieldType.Text, analyzer = "nori")
    private String name;
}
