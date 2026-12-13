package com.educore.security.jwt;

import com.educore.config.EducoreProperties;
import com.educore.security.UserPrincipal;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import java.util.UUID;

@Service
public class JwtService {

    private final EducoreProperties properties;
    private final SecretKey key;

    public JwtService(EducoreProperties properties) {
        this.properties = properties;
        this.key = Keys.hmacShaKeyFor(properties.getSecurity().getJwt().getSecret().getBytes(StandardCharsets.UTF_8));
    }

    public String generateAccessToken(UserPrincipal principal) {
        Instant now = Instant.now();
        Instant exp = now.plusSeconds(properties.getSecurity().getJwt().getAccessTokenMinutes() * 60);
        return Jwts.builder()
                .subject(principal.getId().toString())
                .claim("email", principal.getEmail())
                .claim("roles", principal.getRoles())
                .claim("permissions", principal.getPermissions())
                .claim("name", principal.getDisplayName())
                .issuedAt(Date.from(now))
                .expiration(Date.from(exp))
                .signWith(key)
                .compact();
    }

    public long getAccessTokenExpiresInSeconds() {
        return properties.getSecurity().getJwt().getAccessTokenMinutes() * 60;
    }

    public long getRefreshTokenExpiresInDays() {
        return properties.getSecurity().getJwt().getRefreshTokenDays();
    }

    public UUID extractUserId(String token) {
        return UUID.fromString(parseClaims(token).getSubject());
    }

    public boolean isValid(String token) {
        try {
            Claims claims = parseClaims(token);
            return claims.getExpiration().after(new Date());
        } catch (Exception ex) {
            return false;
        }
    }

    @SuppressWarnings("unchecked")
    public List<String> extractRoles(String token) {
        Object roles = parseClaims(token).get("roles");
        if (roles instanceof List<?> list) {
            return list.stream().map(Object::toString).toList();
        }
        return List.of();
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
