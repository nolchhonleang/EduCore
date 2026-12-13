package com.educore.documents.web;

import com.educore.common.api.ApiResponse;
import com.educore.common.api.PageRequests;
import com.educore.common.api.PageResponse;
import com.educore.documents.domain.DocumentAccessLog;
import com.educore.documents.domain.DocumentCategory;
import com.educore.documents.domain.DocumentVersion;
import com.educore.documents.domain.ManagedDocument;
import com.educore.documents.service.DocumentService;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/documents")
@Transactional
public class DocumentController {

    private final DocumentService documentService;

    public DocumentController(DocumentService documentService) {
        this.documentService = documentService;
    }

    @GetMapping("/categories")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<List<CategoryResponse>> categories() {
        return ApiResponse.ok(documentService.categories().stream().map(CategoryResponse::from).toList());
    }

    @GetMapping
    @PreAuthorize("hasAnyAuthority('DOCUMENT_MANAGE','DOCUMENT_SELF','AUDIT_READ','SYSTEM_CONFIG')")
    public ApiResponse<PageResponse<DocumentResponse>> list(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        var result = documentService.search(status, category, PageRequests.of(page, size, Sort.by("createdAt").descending()))
                .map(DocumentResponse::from);
        return ApiResponse.ok(PageResponse.from(result));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('DOCUMENT_MANAGE','DOCUMENT_SELF','AUDIT_READ','SYSTEM_CONFIG')")
    public ApiResponse<DocumentResponse> get(@PathVariable UUID id) {
        return ApiResponse.ok(DocumentResponse.from(documentService.get(id)));
    }

    @PostMapping(consumes = {"multipart/form-data"})
    @PreAuthorize("hasAnyAuthority('DOCUMENT_MANAGE','DOCUMENT_SELF','SYSTEM_CONFIG')")
    public ApiResponse<DocumentResponse> upload(
            @RequestParam String categoryCode,
            @RequestParam String title,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) String relatedType,
            @RequestParam(required = false) String relatedId,
            @RequestParam(required = false) String sensitivity,
            @RequestParam("file") MultipartFile file
    ) throws IOException {
        return ApiResponse.ok("Document uploaded", DocumentResponse.from(
                documentService.upload(categoryCode, title, description, relatedType, relatedId, sensitivity, file)
        ));
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasAnyAuthority('DOCUMENT_MANAGE','SYSTEM_CONFIG')")
    public ApiResponse<DocumentResponse> approve(@PathVariable UUID id, @RequestParam(defaultValue = "true") boolean approve,
                                                 @RequestParam(required = false) String reason) {
        return ApiResponse.ok(DocumentResponse.from(documentService.approve(id, approve, reason)));
    }

    @PostMapping("/{id}/delete")
    @PreAuthorize("hasAnyAuthority('DOCUMENT_MANAGE','SYSTEM_CONFIG')")
    public ApiResponse<DocumentResponse> delete(@PathVariable UUID id, @RequestParam(required = false) String reason) {
        return ApiResponse.ok(DocumentResponse.from(documentService.softDelete(id, reason)));
    }

    @GetMapping("/{id}/download")
    @PreAuthorize("hasAnyAuthority('DOCUMENT_MANAGE','DOCUMENT_SELF','SYSTEM_CONFIG')")
    public ResponseEntity<org.springframework.core.io.Resource> download(@PathVariable UUID id) {
        var payload = documentService.download(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + payload.filename() + "\"")
                .header("X-EduCore-Synthetic-Document", "true")
                .contentType(payload.mediaType())
                .contentLength(payload.size())
                .body(payload.resource());
    }

    @GetMapping("/{id}/versions")
    @PreAuthorize("hasAnyAuthority('DOCUMENT_MANAGE','DOCUMENT_SELF','AUDIT_READ','SYSTEM_CONFIG')")
    public ApiResponse<List<VersionResponse>> versions(@PathVariable UUID id) {
        return ApiResponse.ok(documentService.versions(id).stream().map(VersionResponse::from).toList());
    }

    @GetMapping("/{id}/access-logs")
    @PreAuthorize("hasAnyAuthority('DOCUMENT_MANAGE','AUDIT_READ','SYSTEM_CONFIG')")
    public ApiResponse<PageResponse<AccessLogResponse>> accessLogs(
            @PathVariable UUID id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        var result = documentService.accessHistory(id, PageRequests.of(page, size))
                .map(AccessLogResponse::from);
        return ApiResponse.ok(PageResponse.from(result));
    }

    public record CategoryResponse(UUID id, String code, String name, String description, Integer retentionDays, boolean requiresApproval) {
        static CategoryResponse from(DocumentCategory c) {
            return new CategoryResponse(c.getId(), c.getCode(), c.getName(), c.getDescription(), c.getRetentionDays(), c.isRequiresApproval());
        }
    }

    public record DocumentResponse(
            UUID id, String title, String description, String status, String sensitivity,
            String categoryCode, String categoryName, String relatedType, String relatedId,
            int currentVersion, boolean synthetic, Instant createdAt, Instant expiresAt
    ) {
        static DocumentResponse from(ManagedDocument d) {
            return new DocumentResponse(
                    d.getId(), d.getTitle(), d.getDescription(), d.getStatus(), d.getSensitivity(),
                    d.getCategory().getCode(), d.getCategory().getName(), d.getRelatedType(), d.getRelatedId(),
                    d.getCurrentVersion(), d.isSynthetic(), d.getCreatedAt(), d.getExpiresAt()
            );
        }
    }

    public record VersionResponse(int versionNo, String filename, String contentType, long sizeBytes, String checksum, Instant uploadedAt, String changeNote) {
        static VersionResponse from(DocumentVersion v) {
            return new VersionResponse(v.getVersionNo(), v.getOriginalFilename(), v.getContentType(), v.getSizeBytes(),
                    v.getChecksumSha256(), v.getUploadedAt(), v.getChangeNote());
        }
    }

    public record AccessLogResponse(String action, String outcome, String actorEmail, Integer versionNo, Instant createdAt) {
        static AccessLogResponse from(DocumentAccessLog log) {
            return new AccessLogResponse(log.getAction(), log.getOutcome(), log.getActorEmail(), log.getVersionNo(), log.getCreatedAt());
        }
    }
}
