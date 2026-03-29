package com.hospital.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

/**
 * Entity for blacklisting JWT tokens on logout.
 * Prevents invalidated tokens from being reused.
 */
@Entity
@Table(name = "token_blacklist", indexes = {
        @Index(name = "idx_blacklist_token", columnList = "token"),
        @Index(name = "idx_blacklist_expiry", columnList = "expiry_date")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TokenBlacklist {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 512)
    private String token;

    @Column(name = "expiry_date", nullable = false)
    private Instant expiryDate;

    @Column(name = "blacklisted_at", nullable = false, updatable = false)
    private Instant blacklistedAt = Instant.now();

    @Column(length = 100)
    private String reason;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "ip_address", length = 45)
    private String ipAddress;
}
