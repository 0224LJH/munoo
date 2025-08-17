package io.ssafy.munoo.program.service;

import io.ssafy.munoo.program.repository.document.ProgramDocument;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.elasticsearch.core.ElasticsearchOperations;
import org.springframework.data.elasticsearch.core.SearchHit;
import org.springframework.data.elasticsearch.core.SearchHits;
import org.springframework.data.elasticsearch.core.query.Criteria;
import org.springframework.data.elasticsearch.core.query.CriteriaQuery;
import org.springframework.data.elasticsearch.core.query.Query;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProgramSearchService {

    private final ElasticsearchOperations elasticsearchOperations;

    public List<Long> searchProgramIncluding(String keyword) {
        Criteria criteria = new Criteria("name").fuzzy(keyword);

        Query query = new CriteriaQuery(criteria);

        SearchHits<ProgramDocument> searchResult = elasticsearchOperations.search(query, ProgramDocument.class);

        List<Long> result = new ArrayList<>();

        for (SearchHit<ProgramDocument> item : searchResult) {
            result.add(item.getContent().getProgramId());
        }

        return result;
    }
}
