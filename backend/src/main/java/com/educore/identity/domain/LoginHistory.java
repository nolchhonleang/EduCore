package com.educore.identity.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import org.hibernate.annotations.UuidGenerator;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "login_history")
public class LoginHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @UuidGenerator
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "email_attempted")
    private String emailAttempted;

    @Column(nullable = false)
    private boolean success;

    @Column(name = "failure_reason", length = 128)
    private String failureReason;

    @Column(name = "ip_address", length = 64)
    private String ipAddress;

    @Column(name = "user_agent", length = 512)
    private String userAgent;

    @Column(name = "occurred_at", nullable = false)
    private Instant occurredAt;

    @PrePersist
    void onCreate() {
        occurredAt = Instant.now();
    }

    public static LoginHistory success(User user, String ip, String ua) {
        LoginHistory h = new LoginHistory();
        h.user = user;
        h.emailAttempted = user.getEmail();
        h.success = true;
        h.ipAddress = ip;
        h.userAgent = ua;
        return h;
    }

    public static LoginHistory failure(User user, String email, String reason, String ip, String ua) {
        LoginHistory h = new LoginHistory();
        h.user = user;
        h.emailAttempted = email;
        h.success = false;
        h.failureReason = reason;
        h.ipAddress = ip;
        h.userAgent = ua;
        return h;
    }

    public UUID getId() {
        return id;
    }
}
