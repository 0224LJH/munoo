package io.ssafy.munoo.moment.service;

import io.ssafy.munoo.moment.dto.BriefMomentInfoDto;
import io.ssafy.munoo.moment.dto.MomentThumbNailResultDto;
import io.ssafy.munoo.moment.repository.MomentImageRepository;
import io.ssafy.munoo.moment.repository.document.MomentDocument;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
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
public class MomentSearchService {

    private final ElasticsearchOperations elasticsearchOperations;
    private final MomentImageRepository momentImageRepository;

    public List<BriefMomentInfoDto> searchMomentIncluding(String keyword) {
        Criteria criteria = new Criteria("title").contains(keyword)
                .or("content").contains(keyword);

        Query query = new CriteriaQuery(criteria);

        SearchHits<MomentDocument> searchResult = elasticsearchOperations.search(query, MomentDocument.class);

        List<BriefMomentInfoDto> result = new ArrayList<>();

        List<Long> ids = searchResult.getSearchHits().stream().map(h -> h.getContent().getMomentId()).toList();

        List<MomentThumbNailResultDto> thumbNails = momentImageRepository.findAllThumbnailByMomentId(ids);

        Map<Long, String> thumbnailMap = new HashMap<>();
        for (MomentThumbNailResultDto item : thumbNails) {
            thumbnailMap.put(item.getId(), item.getThumbNail());
        }

        for (SearchHit<MomentDocument> item : searchResult) {
            MomentDocument momentDocument = item.getContent();
            result.add(BriefMomentInfoDto.builder()
                    .title(momentDocument.getTitle())
                    .content(momentDocument.getContent())
                    .momentId(momentDocument.getMomentId())
                    .momentType(momentDocument.getType())
                    .programName(momentDocument.getProgramName())
                    .imageUrl(thumbnailMap.get(momentDocument.getMomentId()))
                    .build());
        }
        return result;
    }

}
