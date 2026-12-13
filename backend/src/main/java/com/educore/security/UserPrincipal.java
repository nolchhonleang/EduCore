package com.educore.security;

import com.educore.identity.domain.Permission;
import com.educore.identity.domain.Role;
import com.educore.identity.domain.User;
import com.educore.identity.domain.UserStatus;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.Instant;
import java.util.Collection;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

public class UserPrincipal implements UserDetails {

    private final UUID id;
    private final String email;
    private final String username;
    private final String password;
    private final String firstName;
    private final String lastName;
    private final String displayName;
    private final String phone;
    private final boolean hasAvatar;
    private final Instant avatarUpdatedAt;
    private final String locale;
    private final String theme;
    private final UserStatus status;
    private final Set<String> roles;
    private final Set<String> permissions;
    private final Collection<? extends GrantedAuthority> authorities;

    public UserPrincipal(User user) {
        this.id = user.getId();
        this.email = user.getEmail();
        this.username = user.getUsername();
        this.password = user.getPasswordHash();
        this.firstName = user.getFirstName();
        this.lastName = user.getLastName();
        this.displayName = user.getDisplayName() != null ? user.getDisplayName() : user.getFullName();
        this.phone = user.getPhone();
        this.hasAvatar = user.getAvatarKey() != null && !user.getAvatarKey().isBlank();
        this.avatarUpdatedAt = user.getAvatarUpdatedAt();
        this.locale = user.getLocale();
        this.theme = user.getTheme();
        this.status = user.getStatus();
        this.roles = user.getRoles().stream().map(Role::getCode).collect(Collectors.toSet());
        this.permissions = user.getRoles().stream()
                .flatMap(r -> r.getPermissions().stream())
                .map(Permission::getCode)
                .collect(Collectors.toSet());

        Set<GrantedAuthority> auths = new HashSet<>();
        roles.forEach(code -> auths.add(new SimpleGrantedAuthority("ROLE_" + code)));
        permissions.forEach(code -> auths.add(new SimpleGrantedAuthority(code)));
        this.authorities = auths;
    }

    public UUID getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public String getAccountUsername() {
        return username;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getPhone() {
        return phone;
    }

    public boolean isHasAvatar() {
        return hasAvatar;
    }

    public Instant getAvatarUpdatedAt() {
        return avatarUpdatedAt;
    }

    public String getLocale() {
        return locale;
    }

    public String getTheme() {
        return theme;
    }

    public UserStatus getStatus() {
        return status;
    }

    public Set<String> getRoles() {
        return roles;
    }

    public Set<String> getPermissions() {
        return permissions;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return status != UserStatus.LOCKED && status != UserStatus.SUSPENDED;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return status == UserStatus.ACTIVE;
    }
}
