package com.educore.search.web.dto;

import java.util.List;
import java.util.UUID;

public final class SearchDtos {

    private SearchDtos() {
    }

    public record SearchHit(
            String type,
            UUID id,
            String title,
            String subtitle,
            String href,
            String badge
    ) {
    }

    public record SearchResponse(
            String query,
            List<SearchHit> results,
            int total
    ) {
    }
}
