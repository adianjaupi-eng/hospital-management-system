package com.hospital.service;

import com.hospital.exception.InvalidRequestException;
import com.hospital.model.RefreshToken;
import com.hospital.model.User;
import com.hospital.repository.RefreshTokenRepository;
import com.hospital.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

/**
 * Service for managing refresh tokens with automatic rotation.
 * Implements token rotation strategy to prevent token theft and replay attacks.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final UserRepository userRepository;

    @Value("${jwt.refresh.expiration:604800000}") // 7 days default
    private Long refreshTokenDuration;

    /**
     * Create a new refresh token for a user.
     * Deletes any existing refresh tokens for the user.
     */
    @Transactional
    public RefreshToken createRefreshToken(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new InvalidRequestException("User not found"));

        // Delete old refresh tokens for this user (only one active token per user)
        refreshTokenRepository.deleteByUser(user);

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUser(user);
        refreshToken.setToken(UUID.randomUUID().toString());
        refreshToken.setExpiryDate(Instant.now().plusMillis(refreshTokenDuration));
        refreshToken.setRevoked(false);
        refreshToken.setCreatedAt(Instant.now());

        RefreshToken saved = refreshTokenRepository.save(refreshToken);
        log.info("Created refresh token for user: {}", user.getUsername());

        return saved;
    }

    /**
     * Verify refresh token and rotate it (create new one, revoke old one).
     * This implements the refresh token rotation strategy.
     */
    @Transactional
    public RefreshToken verifyAndRotate(String token) {
        RefreshToken refreshToken = refreshTokenRepository.findByToken(token)
                .orElseThrow(() -> new InvalidRequestException("Invalid refresh token"));

        if (refreshToken.isRevoked()) {
            log.warn("Attempt to use revoked refresh token for user: {}",
                    refreshToken.getUser().getUsername());
            throw new InvalidRequestException("Refresh token has been revoked");
        }

        if (refreshToken.isExpired()) {
            log.warn("Attempt to use expired refresh token for user: {}",
                    refreshToken.getUser().getUsername());
            refreshTokenRepository.delete(refreshToken);
            throw new InvalidRequestException("Refresh token expired. Please login again.");
        }

        // Revoke old token
        refreshToken.setRevoked(true);
        refreshToken.setRevokedAt(Instant.now());
        refreshTokenRepository.save(refreshToken);

        log.info("Rotating refresh token for user: {}", refreshToken.getUser().getUsername());

        // Create new refresh token (rotation)
        return createRefreshToken(refreshToken.getUser().getUserId());
    }

    /**
     * Verify refresh token without rotation (for validation only).
     */
    public RefreshToken verifyToken(String token) {
        RefreshToken refreshToken = refreshTokenRepository.findByToken(token)
                .orElseThrow(() -> new InvalidRequestException("Invalid refresh token"));

        if (refreshToken.isRevoked() || refreshToken.isExpired()) {
            throw new InvalidRequestException("Refresh token is invalid or expired");
        }

        return refreshToken;
    }

    /**
     * Manually revoke a refresh token.
     */
    @Transactional
    public void revokeToken(String token) {
        refreshTokenRepository.findByToken(token).ifPresent(rt -> {
            rt.setRevoked(true);
            rt.setRevokedAt(Instant.now());
            refreshTokenRepository.save(rt);
            log.info("Revoked refresh token for user: {}", rt.getUser().getUsername());
        });
    }

    /**
     * Revoke all refresh tokens for a user.
     * Useful for "logout from all devices" or security incidents.
     */
    @Transactional
    public void revokeAllUserTokens(Long userId) {
        refreshTokenRepository.deleteByUserId(userId);
        log.info("Revoked all refresh tokens for user ID: {}", userId);
    }

    /**
     * Cleanup expired refresh tokens daily at 3 AM.
     */
    @Scheduled(cron = "0 0 3 * * *")
    @Transactional
    public void cleanupExpiredTokens() {
        log.info("Starting cleanup of expired refresh tokens");
        refreshTokenRepository.deleteExpiredTokens(Instant.now());
        log.info("Completed cleanup of expired refresh tokens");
    }
}
