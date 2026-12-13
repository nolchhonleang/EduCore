package com.educore.identity.web.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank @Size(max = 100) String firstName,
        @NotBlank @Size(max = 100) String lastName,
        @Size(max = 200) String displayName,
        @Size(max = 40) String phone,
        @NotBlank @Pattern(regexp = "en|km", message = "locale must be en or km") String locale,
        @NotBlank @Pattern(regexp = "light|dark|system", message = "theme must be light, dark, or system") String theme
) {
}
