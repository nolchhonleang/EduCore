package com.educore.identity.service;

import com.educore.audit.AuditService;
import com.educore.common.exception.ForbiddenException;
import com.educore.common.exception.ResourceNotFoundException;
import com.educore.common.exception.UnauthorizedException;
import com.educore.config.EducoreProperties;
import com.educore.identity.domain.LoginHistory;
import com.educore.identity.domain.RefreshToken;
import com.educore.identity.domain.User;
import com.educore.identity.domain.UserStatus;
import com.educore.identity.repository.LoginHistoryRepository;
import com.educore.identity.repository.RefreshTokenRepository;
import com.educore.identity.repository.UserRepository;
import com.educore.identity.web.dto.ChangePasswordRequest;
import com.educore.identity.web.dto.LoginRequest;
import com.educore.identity.web.dto.LoginResponse;
import com.educore.identity.web.dto.UpdateProfileRequest;
import com.educore.identity.web.dto.UserMeResponse;
import com.educore.security.UserPrincipal;
import com.educore.security.jwt.JwtService;
import org.springframework.core.io.InputStreamResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class AuthService {

    private static final long MAX_AVATAR_BYTES = 2L * 1024 * 1024;
    private static final Set<String> AVATAR_TYPES = Set.of("image/jpeg", "image/png", "image/webp", "image/gif");

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final LoginHistoryRepository loginHistoryRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EducoreProperties properties;
    private final AuditService auditService;
    private final Path avatarRoot;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            LoginHistoryRepository loginHistoryRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            EducoreProperties properties,
            AuditService auditService
    ) throws IOException {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.loginHistoryRepository = loginHistoryRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.properties = properties;
        this.auditService = auditService;
        this.avatarRoot = Path.of(properties.getStorage().getLocalPath(), "avatars").toAbsolutePath().normalize();
        Files.createDirectories(avatarRoot);
    }

    @Transactional
    public LoginResponse login(LoginRequest request, String ip, String userAgent) {
        User user = userRepository.findByEmailWithRoles(request.email())
                .orElse(null);

        if (user == null) {
            loginHistoryRepository.save(LoginHistory.failure(null, request.email(), "USER_NOT_FOUND", ip, userAgent));
            throw new UnauthorizedException("Invalid credentials");
        }

        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(Instant.now())) {
            loginHistoryRepository.save(LoginHistory.failure(user, request.email(), "LOCKED", ip, userAgent));
            throw new ForbiddenException("Account is temporarily locked. Try again later.");
        }

        if (user.getStatus() == UserStatus.SUSPENDED || user.getStatus() == UserStatus.DEACTIVATED) {
            loginHistoryRepository.save(LoginHistory.failure(user, request.email(), "SUSPENDED", ip, userAgent));
            throw new ForbiddenException("Account is not active");
        }

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            handleFailedLogin(user);
            loginHistoryRepository.save(LoginHistory.failure(user, request.email(), "BAD_PASSWORD", ip, userAgent));
            throw new UnauthorizedException("Invalid credentials");
        }

        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        if (user.getStatus() == UserStatus.LOCKED) {
            user.setStatus(UserStatus.ACTIVE);
        }
        user.setLastLoginAt(Instant.now());
        userRepository.save(user);
        loginHistoryRepository.save(LoginHistory.success(user, ip, userAgent));

        UserPrincipal principal = new UserPrincipal(user);
        String accessToken = jwtService.generateAccessToken(principal);
        String refreshToken = issueRefreshToken(user, ip, userAgent);

        return new LoginResponse(
                accessToken,
                refreshToken,
                "Bearer",
                jwtService.getAccessTokenExpiresInSeconds(),
                UserMeResponse.from(principal)
        );
    }

    @Transactional
    public LoginResponse refresh(String rawRefreshToken, String ip, String userAgent) {
        String hash = hashToken(rawRefreshToken);
        RefreshToken stored = refreshTokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token"));

        if (stored.getRevokedAt() != null) {
            refreshTokenRepository.revokeFamily(stored.getFamilyId(), Instant.now());
            throw new UnauthorizedException("Refresh token reuse detected");
        }

        if (stored.getExpiresAt().isBefore(Instant.now())) {
            throw new UnauthorizedException("Refresh token expired");
        }

        User user = userRepository.findByIdWithRoles(stored.getUser().getId())
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        stored.setRevokedAt(Instant.now());
        String newRaw = createRawRefreshToken();
        RefreshToken replacement = new RefreshToken();
        replacement.setUser(user);
        replacement.setTokenHash(hashToken(newRaw));
        replacement.setFamilyId(stored.getFamilyId());
        replacement.setExpiresAt(Instant.now().plus(jwtService.getRefreshTokenExpiresInDays(), ChronoUnit.DAYS));
        replacement.setIpAddress(ip);
        replacement.setUserAgent(userAgent);
        RefreshToken saved = refreshTokenRepository.save(replacement);
        stored.setReplacedBy(saved.getId());
        refreshTokenRepository.save(stored);

        UserPrincipal principal = new UserPrincipal(user);
        return new LoginResponse(
                jwtService.generateAccessToken(principal),
                newRaw,
                "Bearer",
                jwtService.getAccessTokenExpiresInSeconds(),
                UserMeResponse.from(principal)
        );
    }

    @Transactional
    public void logout(String rawRefreshToken, UUID userId) {
        if (rawRefreshToken != null && !rawRefreshToken.isBlank()) {
            refreshTokenRepository.findByTokenHash(hashToken(rawRefreshToken)).ifPresent(token -> {
                token.setRevokedAt(Instant.now());
                refreshTokenRepository.save(token);
            });
        } else if (userId != null) {
            refreshTokenRepository.revokeAllForUser(userId, Instant.now());
        }
    }

    @Transactional(readOnly = true)
    public UserMeResponse me(UUID userId) {
        User user = userRepository.findByIdWithRoles(userId)
                .orElseThrow(() -> new UnauthorizedException("User not found"));
        return UserMeResponse.from(new UserPrincipal(user));
    }

    @Transactional
    public void changePassword(UUID userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException("User not found"));
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new UnauthorizedException("Current password is incorrect");
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("New password must be different from the current password");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        user.setPasswordChangedAt(Instant.now());
        user.setMustChangePassword(false);
        userRepository.save(user);
        refreshTokenRepository.revokeAllForUser(userId, Instant.now());
        auditService.record(
                "PASSWORD_CHANGE",
                "USER",
                userId.toString(),
                "SUCCESS",
                "User changed password",
                null,
                Map.of("passwordChangedAt", user.getPasswordChangedAt().toString())
        );
    }

    @Transactional
    public UserMeResponse updateProfile(UUID userId, UpdateProfileRequest request) {
        User user = userRepository.findByIdWithRoles(userId)
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        Map<String, Object> before = profileSnapshot(user);
        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        String display = request.displayName() == null || request.displayName().isBlank()
                ? user.getFullName()
                : request.displayName().trim();
        user.setDisplayName(display);
        user.setPhone(blankToNull(request.phone()));
        user.setLocale(request.locale());
        user.setTheme(request.theme());
        userRepository.save(user);

        auditService.record(
                "PROFILE_UPDATE",
                "USER",
                userId.toString(),
                "SUCCESS",
                "User updated profile",
                before,
                profileSnapshot(user)
        );
        return UserMeResponse.from(new UserPrincipal(user));
    }

    @Transactional
    public UserMeResponse uploadAvatar(UUID userId, MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Avatar file is required");
        }
        if (file.getSize() > MAX_AVATAR_BYTES) {
            throw new IllegalArgumentException("Avatar must be 2MB or smaller");
        }
        String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase();
        if (!AVATAR_TYPES.contains(contentType)) {
            throw new IllegalArgumentException("Avatar must be JPEG, PNG, WebP, or GIF");
        }

        User user = userRepository.findByIdWithRoles(userId)
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        String extension = switch (contentType) {
            case "image/png" -> "png";
            case "image/webp" -> "webp";
            case "image/gif" -> "gif";
            default -> "jpg";
        };
        String key = userId + "." + extension;
        Path target = resolveAvatarPath(key);
        Files.createDirectories(target.getParent());
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        }

        if (user.getAvatarKey() != null && !user.getAvatarKey().equals(key)) {
            Files.deleteIfExists(resolveAvatarPath(user.getAvatarKey()));
        }

        user.setAvatarKey(key);
        user.setAvatarContentType(contentType);
        user.setAvatarUpdatedAt(Instant.now());
        userRepository.save(user);

        auditService.record(
                "AVATAR_UPLOAD",
                "USER",
                userId.toString(),
                "SUCCESS",
                "User uploaded profile photo",
                null,
                Map.of("avatarKey", key, "contentType", contentType)
        );
        return UserMeResponse.from(new UserPrincipal(user));
    }

    @Transactional
    public UserMeResponse removeAvatar(UUID userId) throws IOException {
        User user = userRepository.findByIdWithRoles(userId)
                .orElseThrow(() -> new UnauthorizedException("User not found"));
        if (user.getAvatarKey() != null) {
            Files.deleteIfExists(resolveAvatarPath(user.getAvatarKey()));
        }
        user.setAvatarKey(null);
        user.setAvatarContentType(null);
        user.setAvatarUpdatedAt(null);
        userRepository.save(user);
        auditService.record(
                "AVATAR_REMOVE",
                "USER",
                userId.toString(),
                "SUCCESS",
                "User removed profile photo",
                null,
                null
        );
        return UserMeResponse.from(new UserPrincipal(user));
    }

    @Transactional(readOnly = true)
    public AvatarFile loadAvatar(UUID userId) throws IOException {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException("User not found"));
        if (user.getAvatarKey() == null || user.getAvatarKey().isBlank()) {
            throw new ResourceNotFoundException("No avatar uploaded");
        }
        Path path = resolveAvatarPath(user.getAvatarKey());
        if (!Files.exists(path)) {
            throw new ResourceNotFoundException("Avatar file missing");
        }
        String contentType = user.getAvatarContentType() != null
                ? user.getAvatarContentType()
                : MediaType.APPLICATION_OCTET_STREAM_VALUE;
        Resource resource = new InputStreamResource(Files.newInputStream(path));
        return new AvatarFile(resource, contentType, Files.size(path));
    }

    public record AvatarFile(Resource resource, String contentType, long size) {
    }

    private Path resolveAvatarPath(String key) {
        Path resolved = avatarRoot.resolve(key).normalize();
        if (!resolved.startsWith(avatarRoot)) {
            throw new IllegalArgumentException("Invalid avatar key");
        }
        return resolved;
    }

    private Map<String, Object> profileSnapshot(User user) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("firstName", user.getFirstName());
        map.put("lastName", user.getLastName());
        map.put("displayName", user.getDisplayName());
        map.put("phone", user.getPhone());
        map.put("locale", user.getLocale());
        map.put("theme", user.getTheme());
        return map;
    }

    private String blankToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    private void handleFailedLogin(User user) {
        int attempts = user.getFailedLoginAttempts() + 1;
        user.setFailedLoginAttempts(attempts);
        int max = properties.getSecurity().getPassword().getMaxFailedAttempts();
        if (attempts >= max) {
            user.setStatus(UserStatus.LOCKED);
            user.setLockedUntil(Instant.now().plus(
                    properties.getSecurity().getPassword().getLockoutMinutes(), ChronoUnit.MINUTES));
        }
        userRepository.save(user);
    }

    private String issueRefreshToken(User user, String ip, String userAgent) {
        String raw = createRawRefreshToken();
        RefreshToken token = new RefreshToken();
        token.setUser(user);
        token.setTokenHash(hashToken(raw));
        token.setFamilyId(UUID.randomUUID());
        token.setExpiresAt(Instant.now().plus(jwtService.getRefreshTokenExpiresInDays(), ChronoUnit.DAYS));
        token.setIpAddress(ip);
        token.setUserAgent(userAgent);
        refreshTokenRepository.save(token);
        return raw;
    }

    private String createRawRefreshToken() {
        byte[] bytes = new byte[48];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String hashToken(String raw) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashed = digest.digest(raw.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hashed);
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to hash token", ex);
        }
    }
}
