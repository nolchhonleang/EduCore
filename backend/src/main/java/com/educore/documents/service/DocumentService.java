package com.educore.documents.service;

import com.educore.audit.AuditService;
import com.educore.common.exception.ForbiddenException;
import com.educore.common.exception.ResourceNotFoundException;
import com.educore.common.exception.UnauthorizedException;
import com.educore.config.EducoreProperties;
import com.educore.documents.domain.DocumentAccessLog;
import com.educore.documents.domain.DocumentCategory;
import com.educore.documents.domain.DocumentVersion;
import com.educore.documents.domain.ManagedDocument;
import com.educore.documents.repository.DocumentAccessLogRepository;
import com.educore.documents.repository.DocumentCategoryRepository;
import com.educore.documents.repository.DocumentVersionRepository;
import com.educore.documents.repository.ManagedDocumentRepository;
import com.educore.documents.storage.DocumentStorage;
import com.educore.security.SecurityUtils;
import com.educore.security.UserPrincipal;
import org.springframework.core.io.InputStreamResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.security.DigestInputStream;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class DocumentService {

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "application/pdf",
            "image/png",
            "image/jpeg",
            "text/plain",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );

    private final ManagedDocumentRepository documentRepository;
    private final DocumentCategoryRepository categoryRepository;
    private final DocumentVersionRepository versionRepository;
    private final DocumentAccessLogRepository accessLogRepository;
    private final DocumentStorage storage;
    private final EducoreProperties properties;
    private final AuditService auditService;

    public DocumentService(
            ManagedDocumentRepository documentRepository,
            DocumentCategoryRepository categoryRepository,
            DocumentVersionRepository versionRepository,
            DocumentAccessLogRepository accessLogRepository,
            DocumentStorage storage,
            EducoreProperties properties,
            AuditService auditService
    ) {
        this.documentRepository = documentRepository;
        this.categoryRepository = categoryRepository;
        this.versionRepository = versionRepository;
        this.accessLogRepository = accessLogRepository;
        this.storage = storage;
        this.properties = properties;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<DocumentCategory> categories() {
        return categoryRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Page<ManagedDocument> search(String status, String categoryCode, Pageable pageable) {
        UserPrincipal actor = SecurityUtils.requireCurrentUser();
        String statusFilter = status == null ? "" : status.trim();
        String categoryFilter = categoryCode == null ? "" : categoryCode.trim();
        if (actor.getPermissions().contains("DOCUMENT_MANAGE")
                || actor.getPermissions().contains("SYSTEM_CONFIG")
                || actor.getPermissions().contains("AUDIT_READ")) {
            return documentRepository.search(statusFilter, categoryFilter, pageable);
        }
        if (actor.getPermissions().contains("DOCUMENT_SELF")) {
            return documentRepository.searchOwned(actor.getId(), statusFilter, categoryFilter, pageable);
        }
        throw new ForbiddenException("Document list not permitted");
    }

    @Transactional(readOnly = true)
    public ManagedDocument get(UUID id) {
        ManagedDocument document = documentRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        assertCanRead(document);
        return document;
    }

    @Transactional
    public ManagedDocument upload(
            String categoryCode,
            String title,
            String description,
            String relatedType,
            String relatedId,
            String sensitivity,
            MultipartFile file
    ) throws IOException {
        UserPrincipal actor = SecurityUtils.requireCurrentUser();
        if (!actor.getPermissions().contains("DOCUMENT_MANAGE")
                && !actor.getPermissions().contains("DOCUMENT_SELF")
                && !actor.getPermissions().contains("SYSTEM_CONFIG")) {
            throw new ForbiddenException("Document upload not permitted");
        }

        validateFile(file);
        DocumentCategory category = categoryRepository.findByCode(categoryCode)
                .orElseThrow(() -> new ResourceNotFoundException("Document category not found"));

        ManagedDocument document = new ManagedDocument();
        document.setCategory(category);
        document.setTitle(title);
        document.setDescription(description);
        document.setRelatedType(blankToNull(relatedType));
        document.setRelatedId(blankToNull(relatedId));
        document.setSensitivity(sensitivity == null || sensitivity.isBlank() ? "INTERNAL" : sensitivity);
        document.setOwnerUserId(actor.getId());
        document.setCreatedBy(actor.getId());
        document.setSynthetic(true);
        document.setStatus(category.isRequiresApproval() ? "PENDING_REVIEW" : "APPROVED");
        document.setCurrentVersion(1);
        document = documentRepository.save(document);

        DocumentVersion version = storeVersion(document, 1, file, actor.getId(), "Initial upload");
        versionRepository.save(version);

        auditService.record(
                "DOCUMENT_UPLOAD",
                "DOCUMENT",
                document.getId().toString(),
                "SUCCESS",
                "Uploaded synthetic document v1",
                null,
                Map.of(
                        "title", document.getTitle(),
                        "category", category.getCode(),
                        "filename", version.getOriginalFilename(),
                        "checksum", version.getChecksumSha256()
                )
        );
        logAccess(document.getId(), 1, "UPLOAD", "SUCCESS");
        return document;
    }

    @Transactional
    public ManagedDocument approve(UUID id, boolean approve, String reason) {
        UserPrincipal actor = SecurityUtils.requireCurrentUser();
        if (!actor.getPermissions().contains("DOCUMENT_MANAGE") && !actor.getPermissions().contains("SYSTEM_CONFIG")) {
            throw new ForbiddenException("Document approval not permitted");
        }
        ManagedDocument document = documentRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        String before = document.getStatus();
        document.setStatus(approve ? "APPROVED" : "REJECTED");
        documentRepository.save(document);
        auditService.record(
                approve ? "DOCUMENT_APPROVE" : "DOCUMENT_REJECT",
                "DOCUMENT",
                document.getId().toString(),
                "SUCCESS",
                reason,
                Map.of("status", before),
                Map.of("status", document.getStatus())
        );
        return document;
    }

    @Transactional
    public ManagedDocument softDelete(UUID id, String reason) {
        UserPrincipal actor = SecurityUtils.requireCurrentUser();
        if (!actor.getPermissions().contains("DOCUMENT_MANAGE") && !actor.getPermissions().contains("SYSTEM_CONFIG")) {
            throw new ForbiddenException("Document deletion not permitted");
        }
        ManagedDocument document = documentRepository.findActiveById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        document.setStatus("DELETED");
        document.setDeletedAt(Instant.now());
        documentRepository.save(document);
        auditService.record(
                "DOCUMENT_DELETE",
                "DOCUMENT",
                document.getId().toString(),
                "SUCCESS",
                reason,
                null,
                Map.of("deletedAt", document.getDeletedAt().toString())
        );
        logAccess(document.getId(), document.getCurrentVersion(), "DELETE", "SUCCESS");
        return document;
    }

    @Transactional(readOnly = true)
    public DownloadPayload download(UUID id) {
        ManagedDocument document = get(id);
        if (!"APPROVED".equals(document.getStatus())
                && !SecurityUtils.requireCurrentUser().getPermissions().contains("DOCUMENT_MANAGE")
                && !SecurityUtils.requireCurrentUser().getPermissions().contains("SYSTEM_CONFIG")) {
            throw new ForbiddenException("Document is not available for download");
        }
        DocumentVersion version = versionRepository.findByDocumentIdAndVersionNo(document.getId(), document.getCurrentVersion())
                .orElseThrow(() -> new ResourceNotFoundException("Document version not found"));
        InputStream stream = storage.open(version.getStorageKey());
        logAccess(document.getId(), version.getVersionNo(), "DOWNLOAD", "SUCCESS");
        auditService.record(
                "DOCUMENT_DOWNLOAD",
                "DOCUMENT",
                document.getId().toString(),
                "SUCCESS",
                "Authorized download of version " + version.getVersionNo(),
                null,
                Map.of("version", version.getVersionNo(), "filename", version.getOriginalFilename())
        );
        return new DownloadPayload(
                new InputStreamResource(stream),
                version.getOriginalFilename(),
                MediaType.parseMediaType(version.getContentType()),
                version.getSizeBytes()
        );
    }

    @Transactional(readOnly = true)
    public List<DocumentVersion> versions(UUID id) {
        get(id);
        return versionRepository.findByDocumentIdOrderByVersionNoDesc(id);
    }

    @Transactional(readOnly = true)
    public Page<DocumentAccessLog> accessHistory(UUID id, Pageable pageable) {
        get(id);
        return accessLogRepository.findByDocumentIdOrderByCreatedAtDesc(id, pageable);
    }

    private DocumentVersion storeVersion(ManagedDocument document, int versionNo, MultipartFile file, UUID uploader, String note) throws IOException {
        MessageDigest digest;
        try {
            digest = MessageDigest.getInstance("SHA-256");
        } catch (Exception ex) {
            throw new IllegalStateException(ex);
        }
        String key = document.getId() + "/v" + versionNo + "-" + UUID.randomUUID();
        try (InputStream in = file.getInputStream(); DigestInputStream dig = new DigestInputStream(in, digest)) {
            storage.store(key, dig, file.getSize(), file.getContentType());
        }
        DocumentVersion version = new DocumentVersion();
        version.setDocument(document);
        version.setVersionNo(versionNo);
        version.setStorageKey(key);
        version.setOriginalFilename(file.getOriginalFilename() == null ? "document.bin" : file.getOriginalFilename());
        version.setContentType(file.getContentType() == null ? "application/octet-stream" : file.getContentType());
        version.setSizeBytes(file.getSize());
        version.setChecksumSha256(HexFormat.of().formatHex(digest.digest()));
        version.setUploadedBy(uploader);
        version.setChangeNote(note);
        return version;
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File is required");
        }
        if (file.getSize() > properties.getStorage().getMaxFileBytes()) {
            throw new IllegalArgumentException("File exceeds maximum allowed size");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType)) {
            throw new IllegalArgumentException("Unsupported file type. Allowed: PDF, PNG, JPEG, TXT, DOCX");
        }
    }

    private void assertCanRead(ManagedDocument document) {
        UserPrincipal actor = SecurityUtils.currentUser()
                .orElseThrow(() -> new UnauthorizedException("Authentication required"));
        if (actor.getPermissions().contains("DOCUMENT_MANAGE")
                || actor.getPermissions().contains("SYSTEM_CONFIG")
                || actor.getPermissions().contains("AUDIT_READ")) {
            return;
        }
        if (actor.getPermissions().contains("DOCUMENT_SELF")
                && actor.getId().equals(document.getOwnerUserId())) {
            return;
        }
        throw new ForbiddenException("You are not allowed to access this document");
    }

    private void logAccess(UUID documentId, Integer versionNo, String action, String outcome) {
        DocumentAccessLog log = new DocumentAccessLog();
        log.setDocumentId(documentId);
        log.setVersionNo(versionNo);
        SecurityUtils.currentUser().ifPresent(u -> {
            log.setActorUserId(u.getId());
            log.setActorEmail(u.getEmail());
        });
        log.setAction(action);
        log.setOutcome(outcome);
        accessLogRepository.save(log);
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    public record DownloadPayload(InputStreamResource resource, String filename, MediaType mediaType, long size) {
    }
}
