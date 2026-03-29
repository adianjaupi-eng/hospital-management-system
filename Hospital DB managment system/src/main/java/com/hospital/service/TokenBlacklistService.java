package com.hospital.service;

import com.hospital.model.TokenBlacklist;
import com.hospital.repository.TokenBlacklistRepository;
import com.hospital.security.JwtUtils;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Date;

/**
 * Service for managing blacklisted JWT tokens.
 * Prevents invalidated tokens from being reused after logout.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TokenBlacklistService {

    private final TokenBlacklistRepository blacklistRepository;
    private final JwtUtils jwtUtils;

    /**
     * Add a token to the blacklist with default reason.
     */
    @Transactional
    public void blacklistToken(String token) {
        blacklistToken(token, "user_logout", null, (String) null);
    }

    /**
     * Add a token to the blacklist with reason and metadata.
     */
    @Transactional
    public void blacklistToken(String token, String reason, Long userId, String ipAddress) {
        if (blacklistRepository.existsByToken(token)) {
            log.debug("Token already blacklisted");
            return;
        }

        try {
            TokenBlacklist blacklist = new TokenBlacklist();
            blacklist.setToken(token);
            blacklist.setReason(reason);
            blacklist.setUserId(userId);
            blacklist.setIpAddress(ipAddress);
            blacklist.setBlacklistedAt(Instant.now());

            // Get expiry from JWT token
            Date expiry = jwtUtils.getExpirationDateFromJwtToken(token);
            blacklist.setExpiryDate(expiry.toInstant());

            blacklistRepository.save(blacklist);
            log.info("Blacklisted token for user: {} with reason: {}", userId, reason);
        } catch (Exception e) {
            log.error("Failed to blacklist token", e);
            // Still save it even if we can't get expiry
            TokenBlacklist blacklist = new TokenBlacklist();
            blacklist.setToken(token);
            blacklist.setReason(reason);
            blacklist.setUserId(userId);
            blacklist.setIpAddress(ipAddress);
            blacklist.setBlacklistedAt(Instant.now());
            blacklist.setExpiryDate(Instant.now().plusSeconds(900)); // Default 15 min
            blacklistRepository.save(blacklist);
        }
    }

    /**
     * Add token to blacklist with request context.
     */
    @Transactional
    public void blacklistToken(String token, String reason, Long userId, HttpServletRequest request) {
        String ipAddress = getClientIP(request);
        blacklistToken(token, reason, userId, ipAddress);
    }

    /**
     * Check if a token is blacklisted.
     */
    public boolean isBlacklisted(String token) {
        return blacklistRepository.existsByToken(token);
    }

    /**
     * Cleanup expired tokens from blacklist daily at 3 AM.
     * This prevents the blacklist table from growing indefinitely.
     */
    @Scheduled(cron = "0 0 3 * * *")
    @Transactional
    public void cleanupExpiredTokens() {
        log.info("Starting cleanup of expired blacklisted tokens");
        blacklistRepository.deleteExpiredTokens(Instant.now());
        log.info("Completed cleanup of expired blacklisted tokens");
    }

    /**
     * Extract client IP address from request, considering proxies.
     */
    private String getClientIP(HttpServletRequest request) {
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader == null || xfHeader.isEmpty()) {
            return request.getRemoteAddr();
        }
        return xfHeader.split(",")[0].trim();
    }
}
