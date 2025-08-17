package io.ssafy.munoo.elastic.service;

import io.ssafy.munoo.moment.repository.document.MomentDocument;
import io.ssafy.munoo.moment.repository.entity.Moment;
import lombok.RequiredArgsConstructor;
import org.springframework.data.elasticsearch.core.ElasticsearchOperations;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ElasticService {

    private final ElasticsearchOperations elasticsearchOperations;


    public String saveMoment(Moment moment, String programName) {
        MomentDocument momentDocument = MomentDocument.builder()
                .momentId(moment.getId())
                .title(moment.getTitle())
                .content(moment.getContent())
                .programName(programName)
                .type(moment.getType())
                .build();
        return elasticsearchOperations.save(momentDocument).getId();
    }

    public void deleteMoment(Moment moment) {
        elasticsearchOperations.delete(moment.getElasticId(), MomentDocument.class);
    }

    public void updateMoment(Moment moment) {
        MomentDocument momentDocument = MomentDocument.builder()
                .id(moment.getElasticId())
                .momentId(moment.getId())
                .title(moment.getTitle())
                .content(moment.getContent())
                .build();
        elasticsearchOperations.update(momentDocument);
    }
}
