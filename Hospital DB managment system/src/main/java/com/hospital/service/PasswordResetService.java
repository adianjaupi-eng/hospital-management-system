package com.hospital.service;

import com.hospital.exception.InvalidRequestException;
import com.hospital.model.PasswordResetToken;
import com.hospital.model.User;
import com.hospital.repository.PasswordResetTokenRepository;
import com.hospital.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Service for managing password reset functionality.
 * Implements secure password reset flow with email verification.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PasswordResetService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    @Value("${password.reset.expiry.hours:1}")
    private int expiryHours;

    /**
     * Request a password reset token and send email.
     * Returns success even if email doesn't exist (security best practice).
     */
    @Transactional
    public void requestPasswordReset(String email) {
        try {
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new InvalidRequestException("Email not found"));

            // Delete any existing reset tokens for this user
            tokenRepository.deleteByUser(user);

            // Create new reset token
            PasswordResetToken resetToken = new PasswordResetToken();
            resetToken.setToken(UUID.randomUUID().toString());
            resetToken.setUser(user);
            resetToken.setExpiryDate(LocalDateTime.now().plusHours(expiryHours));
            resetToken.setUsed(false);
            resetToken.setCreatedAt(LocalDateTime.now());

            tokenRepository.save(resetToken);

            // Send reset email
            emailService.sendPasswordResetEmail(user.getEmail(), resetToken.getToken());

            log.info("Password reset requested for user: {}", user.getUsername());
        } catch (InvalidRequestException e) {
            // Log but don't reveal if email exists (security best practice)
            log.warn("Password reset requested for non-existent email: {}", email);
            // Still pretend it worked to prevent email enumeration
        }
    }

    /**
     * Reset password using the reset token.
     */
    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken resetToken = tokenRepository.findByToken(token)
                .orElseThrow(() -> new InvalidRequestException("Invalid reset token"));

        if (resetToken.isUsed()) {
            throw new InvalidRequestException("This reset token has already been used");
        }

        if (resetToken.isExpired()) {
            log.warn("Attempt to use expired reset token for user: {}",
                    resetToken.getUser().getUsername());
            throw new InvalidRequestException("Reset token has expired. Please request a new one.");
        }

        // Validate password strength (basic validation)
        validatePassword(newPassword);

        // Update password
        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));

        // Reset failed login attempts if account was locked
        user.setFailedLoginAttempts(0);
        user.setAccountLockedUntil(null);

        userRepository.save(user);

        // Mark token as used
        resetToken.setUsed(true);
        resetToken.setUsedAt(LocalDateTime.now());
        tokenRepository.save(resetToken);

        // Send confirmation email
        emailService.sendPasswordChangedEmail(user.getEmail());

        log.info("Password successfully reset for user: {}", user.getUsername());
    }

    /**
     * Validate password strength.
     */
    private void validatePassword(String password) {
        if (password == null || password.length() < 8) {
            throw new InvalidRequestException("Password must be at least 8 characters long");
        }

        if (!password.matches(".*[A-Z].*")) {
            throw new InvalidRequestException("Password must contain at least one uppercase letter");
        }

        if (!password.matches(".*[a-z].*")) {
            throw new InvalidRequestException("Password must contain at least one lowercase letter");
        }

        if (!password.matches(".*\\d.*")) {
            throw new InvalidRequestException("Password must contain at least one number");
        }

        // Optional: Check for special characters
        // if (!password.matches(".*[!@#$%^&*(),.?\":{}|<>].*")) {
        // throw new InvalidRequestException("Password must contain at least one special
        // character");
        // }
    }

    /**
     * Verify if a reset token is valid (for frontend validation).
     */
    public boolean isTokenValid(String token) {
        return tokenRepository.findByToken(token)
                .map(PasswordResetToken::isValid)
                .orElse(false);
    }

    /**
     * Cleanup expired password reset tokens daily at 3 AM.
     */
    @Scheduled(cron = "0 0 3 * * *")
    @Transactional
    public void cleanupExpiredTokens() {
        log.info("Starting cleanup of expired password reset tokens");
        tokenRepository.deleteExpiredTokens(LocalDateTime.now());
        log.info("Completed cleanup of expired password reset tokens");
    }
}
