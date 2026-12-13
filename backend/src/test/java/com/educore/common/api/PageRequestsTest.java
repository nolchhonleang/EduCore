package com.educore.common.api;

import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Sort;

import static org.junit.jupiter.api.Assertions.assertEquals;

class PageRequestsTest {

    @Test
    void clampsExcessivePageSize() {
        var pageable = PageRequests.of(0, 10_000, Sort.by("id"));
        assertEquals(PageRequests.MAX_SIZE, pageable.getPageSize());
        assertEquals(0, pageable.getPageNumber());
    }

    @Test
    void replacesNonPositiveSizeWithDefault() {
        var pageable = PageRequests.of(2, 0);
        assertEquals(PageRequests.DEFAULT_SIZE, pageable.getPageSize());
        assertEquals(2, pageable.getPageNumber());
    }

    @Test
    void floorsNegativePageToZero() {
        var pageable = PageRequests.of(-5, 10);
        assertEquals(0, pageable.getPageNumber());
        assertEquals(10, pageable.getPageSize());
    }
}
