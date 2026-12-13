package com.educore.identity.web.dto;

import com.educore.security.UserPrincipal;

import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public record UserMeResponse(
        UUID id,
        String email,
        String username,
        String firstName,
        String lastName,
        String displayName,
        String phone,
        boolean hasAvatar,
        Instant avatarUpdatedAt,
        String locale,
        String theme,
        String status,
        Set<String> roles,
        Set<String> permissions
) {
    public static UserMeResponse from(UserPrincipal principal) {
        return new UserMeResponse(
                principal.getId(),
                principal.getEmail(),
                principal.getAccountUsername(),
                principal.getFirstName(),
                principal.getLastName(),
                principal.getDisplayName(),
                principal.getPhone(),
                principal.isHasAvatar(),
                principal.getAvatarUpdatedAt(),
                principal.getLocale(),
                principal.getTheme(),
                principal.getStatus().name(),
                principal.getRoles(),
                principal.getPermissions()
        );
    }
}
