package com.educore.identity.web;

import com.educore.common.api.ApiResponse;
import com.educore.identity.service.AuthService;
import com.educore.identity.web.dto.ChangePasswordRequest;
import com.educore.identity.web.dto.LoginRequest;
import com.educore.identity.web.dto.LoginResponse;
import com.educore.identity.web.dto.RefreshRequest;
import com.educore.identity.web.dto.UpdateProfileRequest;
import com.educore.identity.web.dto.UserMeResponse;
import com.educore.security.SecurityUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest
    ) {
        LoginResponse response = authService.login(request, clientIp(httpRequest), userAgent(httpRequest));
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<LoginResponse>> refresh(
            @Valid @RequestBody RefreshRequest request,
            HttpServletRequest httpRequest
    ) {
        LoginResponse response = authService.refresh(request.refreshToken(), clientIp(httpRequest), userAgent(httpRequest));
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(@RequestBody(required = false) RefreshRequest request) {
        String token = request != null ? request.refreshToken() : null;
        authService.logout(token, SecurityUtils.currentUser().map(u -> u.getId()).orElse(null));
        return ResponseEntity.ok(ApiResponse.ok("Logged out", null));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserMeResponse>> me() {
        return ResponseEntity.ok(ApiResponse.ok(authService.me(SecurityUtils.requireCurrentUserId())));
    }

    @PatchMapping("/me")
    public ResponseEntity<ApiResponse<UserMeResponse>> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Profile updated",
                authService.updateProfile(SecurityUtils.requireCurrentUserId(), request)
        ));
    }

    @PostMapping(value = "/me/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<UserMeResponse>> uploadAvatar(@RequestPart("file") MultipartFile file) throws IOException {
        return ResponseEntity.ok(ApiResponse.ok(
                "Avatar uploaded",
                authService.uploadAvatar(SecurityUtils.requireCurrentUserId(), file)
        ));
    }

    @DeleteMapping("/me/avatar")
    public ResponseEntity<ApiResponse<UserMeResponse>> removeAvatar() throws IOException {
        return ResponseEntity.ok(ApiResponse.ok(
                "Avatar removed",
                authService.removeAvatar(SecurityUtils.requireCurrentUserId())
        ));
    }

    @GetMapping("/me/avatar")
    public ResponseEntity<Resource> avatar() throws IOException {
        UUID userId = SecurityUtils.requireCurrentUserId();
        AuthService.AvatarFile avatar = authService.loadAvatar(userId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CACHE_CONTROL, "private, max-age=300")
                .contentType(MediaType.parseMediaType(avatar.contentType()))
                .contentLength(avatar.size())
                .body(avatar.resource());
    }

    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(SecurityUtils.requireCurrentUserId(), request);
        return ResponseEntity.ok(ApiResponse.ok("Password changed", null));
    }

    private String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    private String userAgent(HttpServletRequest request) {
        String ua = request.getHeader("User-Agent");
        return ua != null && ua.length() > 512 ? ua.substring(0, 512) : ua;
    }
}
