package com.educore.search.web;

import com.educore.common.api.ApiResponse;
import com.educore.search.service.GlobalSearchService;
import com.educore.search.web.dto.SearchDtos.SearchResponse;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/search")
public class SearchController {

    private final GlobalSearchService globalSearchService;

    public SearchController(GlobalSearchService globalSearchService) {
        this.globalSearchService = globalSearchService;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<SearchResponse> search(
            @RequestParam String q,
            @RequestParam(defaultValue = "8") int limit
    ) {
        return ApiResponse.ok(globalSearchService.search(q, limit));
    }
}
