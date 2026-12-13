package com.educore.identity.web.dto;

public record LoginResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        long expiresIn,
        UserMeResponse user
) {
}
