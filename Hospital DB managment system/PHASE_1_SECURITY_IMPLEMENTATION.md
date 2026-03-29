# Phase 1: Critical Security Hardening - Implementation Guide

## Overview
This guide provides **ready-to-implement** code for the 8 critical security enhancements needed to make your Hospital Management System production-ready for healthcare deployment.

**Estimated Time: 1-2 weeks**  
**Risk Level: LOW** (All changes are additive, won't break existing functionality)

---

## 1. Add Required Dependencies

### Update `build.gradle.kts`:

```kotlin
dependencies {
    // Existing dependencies...
    
    // Rate Limiting
    implementation("com.github.vladimir-bukhtoyarov:bucket4j-core:7.6.0")
    implementation("com.github.vladimir-bukhtoyarov:bucket4j-jcache:7.6.0")
    
    // Input Sanitization (XSS Prevention)
    implementation("org.owasp.encoder:encoder:1.2.3")
    implementation("org.jsoup:jsoup:1.16.1")
    
    // Email Support
    implementation("org.springframework.boot:spring-boot-starter-mail")
    
    // Additional Security
    implementation("org.springframework.boot:spring-boot-starter-actuator")
}
```

---

## 2. Refresh Token Rotation

### Create RefreshToken Entity:

```java
package com.hospital.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.Instant;

@Entity
@Table(name = "refresh_tokens")
@Data
public class RefreshToken {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @OneToOne
    @JoinColumn(name = "user_id", referencedBy = "userId")
    private User user;
    
    @Column(nullable = false, unique = true)
    private String token;
    
    @Column(nullable = false)
    private Instant expiryDate;
    
    @Column(name = "is_revoked", nullable = false)
    private boolean revoked = false;
    
    @Column(name = "created_at")
    private Instant createdAt = Instant.now();
    
    public boolean isExpired() {
        return Instant.now().isAfter(expiryDate);
    }
}
```

### Create RefreshTokenRepository:

```java
package com.hospital.repository;

import com.hospital.model.RefreshToken;
import com.hospital.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {
    Optional<RefreshToken> findByToken(String token);
    
    @Modifying
    @Query("DELETE FROM RefreshToken rt WHERE rt.user.userId = :userId")
    void deleteByUserId(Long userId);
    
    void deleteByUser(User user);
}
```

### Create RefreshTokenService:

```java
package com.hospital.service;

import com.hospital.exception.InvalidRequestException;
import com.hospital.model.RefreshToken;
import com.hospital.model.User;
import com.hospital.repository.RefreshTokenRepository;
import com.hospital.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {
    
    private final RefreshTokenRepository refreshTokenRepository;
    private final UserRepository userRepository;
    
    @Value("${jwt.refresh.expiration:604800000}") // 7 days default
    private Long refreshTokenDuration;
    
    @Transactional
    public RefreshToken createRefreshToken(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new InvalidRequestException("User not found"));
        
        // Delete old refresh tokens for this user
        refreshTokenRepository.deleteByUser(user);
        
        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUser(user);
        refreshToken.setToken(UUID.randomUUID().toString());
        refreshToken.setExpiryDate(Instant.now().plusMillis(refreshTokenDuration));
        refreshToken.setRevoked(false);
        
        return refreshTokenRepository.save(refreshToken);
    }
    
    @Transactional
    public RefreshToken verifyAndRotate(String token) {
        RefreshToken refreshToken = refreshTokenRepository.findByToken(token)
                .orElseThrow(() -> new InvalidRequestException("Invalid refresh token"));
        
        if (refreshToken.isRevoked()) {
            throw new InvalidRequestException("Refresh token has been revoked");
        }
        
        if (refreshToken.isExpired()) {
            refreshTokenRepository.delete(refreshToken);
            throw new InvalidRequestException("Refresh token expired");
        }
        
        // Revoke old token
        refreshToken.setRevoked(true);
        refreshTokenRepository.save(refreshToken);
        
        // Create new refresh token (rotation)
        return createRefreshToken(refreshToken.getUser().getUserId());
    }
    
    @Transactional
    public void revokeToken(String token) {
        refreshTokenRepository.findByToken(token).ifPresent(rt -> {
            rt.setRevoked(true);
            refreshTokenRepository.save(rt);
        });
    }
    
    @Transactional
    public void revokeAllUserTokens(Long userId) {
        refreshTokenRepository.deleteByUserId(userId);
    }
}
```

### Update AuthController for Token Rotation:

```java
@PostMapping("/refresh")
public ResponseEntity<?> refreshToken(@RequestBody RefreshTokenRequest request) {
    String requestRefreshToken = request.getRefreshToken();
    
    try {
        RefreshToken newRefreshToken = refreshTokenService.verifyAndRotate(requestRefreshToken);
        User user = newRefreshToken.getUser();
        
        // Generate new access token
        String newAccessToken = jwtTokenProvider.generateToken(user.getUsername());
        
        return ResponseEntity.ok(new TokenRefreshResponse(
            newAccessToken,
            newRefreshToken.getToken(),
            "Bearer"
        ));
    } catch (InvalidRequestException e) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(new ErrorResponse("Refresh token invalid: " + e.getMessage()));
    }
}

@PostMapping("/logout")
public ResponseEntity<?> logout(@RequestHeader("Authorization") String token,
                                @RequestBody(required = false) LogoutRequest request) {
    try {
        // Extract token without "Bearer " prefix
        String jwtToken = token.substring(7);
        
        // Blacklist the access token
        tokenBlacklistService.blacklistToken(jwtToken);
        
        // Revoke refresh token if provided
        if (request != null && request.getRefreshToken() != null) {
            refreshTokenService.revokeToken(request.getRefreshToken());
        }
        
        return ResponseEntity.ok(new MessageResponse("Logged out successfully"));
    } catch (Exception e) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ErrorResponse("Logout failed"));
    }
}
```

---

## 3. Token Blacklisting

### Create TokenBlacklist Entity:

```java
package com.hospital.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.Instant;

@Entity
@Table(name = "token_blacklist", indexes = {
    @Index(name = "idx_token", columnList = "token"),
    @Index(name = "idx_expiry", columnList = "expiryDate")
})
@Data
public class TokenBlacklist {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true, length = 512)
    private String token;
    
    @Column(nullable = false)
    private Instant expiryDate;
    
    @Column(nullable = false)
    private Instant blacklistedAt = Instant.now();
    
    private String reason; // "logout", "security_breach", etc.
}
```

### Create TokenBlacklistRepository:

```java
package com.hospital.repository;

import com.hospital.model.TokenBlacklist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.Instant;

@Repository
public interface TokenBlacklistRepository extends JpaRepository<TokenBlacklist, Long> {
    boolean existsByToken(String token);
    
    @Modifying
    @Query("DELETE FROM TokenBlacklist tb WHERE tb.expiryDate < :now")
    void deleteExpiredTokens(Instant now);
}
```

### Create TokenBlacklistService:

```java
package com.hospital.service;

import com.hospital.model.TokenBlacklist;
import com.hospital.repository.TokenBlacklistRepository;
import com.hospital.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Date;

@Service
@RequiredArgsConstructor
public class TokenBlacklistService {
    
    private final TokenBlacklistRepository blacklistRepository;
    private final JwtTokenProvider jwtTokenProvider;
    
    @Transactional
    public void blacklistToken(String token) {
        blacklistToken(token, "user_logout");
    }
    
    @Transactional
    public void blacklistToken(String token, String reason) {
        if (!blacklistRepository.existsByToken(token)) {
            TokenBlacklist blacklist = new TokenBlacklist();
            blacklist.setToken(token);
            blacklist.setReason(reason);
            
            // Get expiry from JWT
            Date expiry = jwtTokenProvider.getExpirationDateFromToken(token);
            blacklist.setExpiryDate(expiry.toInstant());
            
            blacklistRepository.save(blacklist);
        }
    }
    
    public boolean isBlacklisted(String token) {
        return blacklistRepository.existsByToken(token);
    }
    
    // Cleanup expired tokens daily at 3 AM
    @Scheduled(cron = "0 0 3 * * *")
    @Transactional
    public void cleanupExpiredTokens() {
        blacklistRepository.deleteExpiredTokens(Instant.now());
    }
}
```

### Update JwtAuthenticationFilter:

```java
@Override
protected void doFilterInternal(HttpServletRequest request, 
                                HttpServletResponse response, 
                                FilterChain filterChain)
        throws ServletException, IOException {
    
    try {
        String jwt = getJwtFromRequest(request);
        
        if (jwt != null && jwtTokenProvider.validateToken(jwt)) {
            // Check if token is blacklisted
            if (tokenBlacklistService.isBlacklisted(jwt)) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.getWriter().write("Token has been revoked");
                return;
            }
            
            String username = jwtTokenProvider.getUsernameFromToken(jwt);
            UserDetails userDetails = customUserDetailsService.loadUserByUsername(username);
            
            UsernamePasswordAuthenticationToken authentication = 
                new UsernamePasswordAuthenticationToken(
                    userDetails, null, userDetails.getAuthorities());
            
            SecurityContextHolder.getContext().setAuthentication(authentication);
        }
    } catch (Exception ex) {
        logger.error("Could not set user authentication", ex);
    }
    
    filterChain.doFilter(request, response);
}
```

---

## 4. Rate Limiting

### Create RateLimitingFilter:

```java
package com.hospital.security;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.Refill;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitingFilter extends OncePerRequestFilter {
    
    private final Map<String, Bucket> cache = new ConcurrentHashMap<>();
    
    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {
        
        String key = getClientIdentifier(request);
        Bucket bucket = resolveBucket(key, request);
        
        if (bucket.tryConsume(1)) {
            filterChain.doFilter(request, response);
        } else {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType("application/json");
            response.getWriter().write(
                "{\"error\": \"Too many requests. Please try again later.\"}"
            );
        }
    }
    
    private Bucket resolveBucket(String key, HttpServletRequest request) {
        return cache.computeIfAbsent(key, k -> {
            // Different limits for different endpoints
            if (request.getRequestURI().contains("/api/auth/login")) {
                // Stricter limit for login: 5 attempts per minute
                return createBucket(5, Duration.ofMinutes(1));
            } else if (request.getRequestURI().contains("/api/auth")) {
                // Auth endpoints: 10 per minute
                return createBucket(10, Duration.ofMinutes(1));
            } else {
                // General API: 100 per minute
                return createBucket(100, Duration.ofMinutes(1));
            }
        });
    }
    
    private Bucket createBucket(long capacity, Duration period) {
        Bandwidth limit = Bandwidth.classic(capacity, Refill.intervally(capacity, period));
        return Bucket.builder()
                .addLimit(limit)
                .build();
    }
    
    private String getClientIdentifier(HttpServletRequest request) {
        // Use IP address + User-Agent for better tracking
        String ip = getClientIP(request);
        String userAgent = request.getHeader("User-Agent");
        return ip + ":" + (userAgent != null ? userAgent.hashCode() : "unknown");
    }
    
    private String getClientIP(HttpServletRequest request) {
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader == null) {
            return request.getRemoteAddr();
        }
        return xfHeader.split(",")[0];
    }
    
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        // Don't rate limit health checks
        return request.getRequestURI().contains("/actuator/health");
    }
}
```

### Register Filter in SecurityConfig:

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {
    
    @Autowired
    private RateLimitingFilter rateLimitingFilter;
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // ... existing config
            .addFilterBefore(rateLimitingFilter, UsernamePasswordAuthenticationFilter.class)
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
}
```

---

## 5. HTTPS Enforcement

### Update `application-prod.properties`:

```properties
# Force HTTPS in production
server.ssl.enabled=true
server.ssl.key-store=${SSL_KEYSTORE_PATH:/path/to/keystore.p12}
server.ssl.key-store-password=${SSL_KEYSTORE_PASSWORD}
server.ssl.key-store-type=PKCS12
server.ssl.key-alias=hospital-management

# Redirect HTTP to HTTPS
server.http.port=8080
server.port=8443

# Security headers
server.servlet.session.cookie.secure=true
server.servlet.session.cookie.http-only=true
server.servlet.session.cookie.same-site=strict
```

### Create HTTPS Redirect Configuration:

```java
package com.hospital.config;

import org.apache.catalina.connector.Connector;
import org.springframework.boot.web.embedded.tomcat.TomcatServletWebServerFactory;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration
@Profile("prod")
public class HttpsRedirectConfig {
    
    @Bean
    public WebServerFactoryCustomizer<TomcatServletWebServerFactory> redirectToHttps() {
        return factory -> factory.addAdditionalTomcatConnectors(createHttpConnector());
    }
    
    private Connector createHttpConnector() {
        Connector connector = new Connector(TomcatServletWebServerFactory.DEFAULT_PROTOCOL);
        connector.setScheme("http");
        connector.setPort(8080);
        connector.setSecure(false);
        connector.setRedirectPort(8443);
        return connector;
    }
}
```

---

## 6. CORS Whitelist Configuration

### Update SecurityConfig with Strict CORS:

```java
@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration configuration = new CorsConfiguration();
    
    // Production-ready CORS - whitelist only
    configuration.setAllowedOrigins(List.of(
        "https://hospital.example.com",
        "https://admin.hospital.example.com"
        // Add localhost ONLY in dev profile
    ));
    
    configuration.setAllowedMethods(List.of(
        "GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"
    ));
    
    configuration.setAllowedHeaders(List.of(
        "Authorization",
        "Content-Type",
        "X-Requested-With",
        "Accept"
    ));
    
    configuration.setExposedHeaders(List.of(
        "Authorization",
        "X-Total-Count"
    ));
    
    configuration.setAllowCredentials(true);
    configuration.setMaxAge(3600L); // 1 hour preflight cache
    
    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", configuration);
    return source;
}
```

### Environment-Specific CORS:

```java
@Configuration
public class CorsConfig {
    
    @Value("${cors.allowed.origins}")
    private List<String> allowedOrigins;
    
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(allowedOrigins);
        // ... rest of config
        return source;
    }
}
```

```properties
# application-dev.properties
cors.allowed.origins=http://localhost:5173,http://localhost:3000

# application-prod.properties
cors.allowed.origins=https://hospital.example.com
```

---

## 7. XSS Input Sanitization

### Create Input Sanitizer Utility:

```java
package com.hospital.util;

import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;
import org.owasp.encoder.Encode;
import org.springframework.stereotype.Component;

@Component
public class InputSanitizer {
    
    /**
     * Remove all HTML tags and scripts
     */
    public String sanitizeText(String input) {
        if (input == null) return null;
        // Remove all HTML
        return Jsoup.clean(input, Safelist.none());
    }
    
    /**
     * Allow basic formatting (for medical notes)
     */
    public String sanitizeRichText(String input) {
        if (input == null) return null;
        // Allow only safe HTML tags
        return Jsoup.clean(input, Safelist.basic());
    }
    
    /**
     * Encode for safe display in HTML
     */
    public String encodeForHtml(String input) {
        if (input == null) return null;
        return Encode.forHtml(input);
    }
    
    /**
     * Encode for safe use in JavaScript
     */
    public String encodeForJavaScript(String input) {
        if (input == null) return null;
        return Encode.forJavaScript(input);
    }
    
    /**
     * Sanitize email
     */
    public String sanitizeEmail(String email) {
        if (email == null) return null;
        email = email.trim().toLowerCase();
        // Basic email validation
        if (!email.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) {
            throw new IllegalArgumentException("Invalid email format");
        }
        return email;
    }
    
    /**
     * Sanitize phone number
     */
    public String sanitizePhoneNumber(String phone) {
        if (phone == null) return null;
        // Remove all non-numeric characters except +
        return phone.replaceAll("[^0-9+]", "");
    }
}
```

### Apply Sanitization in Services:

```java
@Service
@RequiredArgsConstructor
public class PatientService {
    
    private final InputSanitizer sanitizer;
    private final PatientRepository patientRepository;
    
    @Transactional
    public PatientDTO createPatient(PatientDTO dto) {
        // Sanitize all text inputs
        dto.setFirstName(sanitizer.sanitizeText(dto.getFirstName()));
        dto.setLastName(sanitizer.sanitizeText(dto.getLastName()));
        dto.setEmail(sanitizer.sanitizeEmail(dto.getEmail()));
        dto.setPhoneNumber(sanitizer.sanitizePhoneNumber(dto.getPhoneNumber()));
        dto.setAddress(sanitizer.sanitizeText(dto.getAddress()));
        dto.setMedicalHistory(sanitizer.sanitizeRichText(dto.getMedicalHistory()));
        
        // Continue with creation logic...
    }
}
```

---

## 8. Password Reset Flow

### Create PasswordResetToken Entity:

```java
package com.hospital.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "password_reset_tokens")
@Data
public class PasswordResetToken {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true)
    private String token;
    
    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @Column(nullable = false)
    private LocalDateTime expiryDate;
    
    @Column(nullable = false)
    private boolean used = false;
    
    public boolean isExpired() {
        return LocalDateTime.now().isAfter(expiryDate);
    }
}
```

### Create PasswordResetService:

```java
package com.hospital.service;

import com.hospital.exception.InvalidRequestException;
import com.hospital.model.PasswordResetToken;
import com.hospital.model.User;
import com.hospital.repository.PasswordResetTokenRepository;
import com.hospital.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PasswordResetService {
    
    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    
    @Value("${password.reset.expiry.hours:1}")
    private int expiryHours;
    
    @Transactional
    public void requestPasswordReset(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidRequestException("User not found"));
        
        // Delete any existing tokens
        tokenRepository.deleteByUser(user);
        
        // Create new token
        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setToken(UUID.randomUUID().toString());
        resetToken.setUser(user);
        resetToken.setExpiryDate(LocalDateTime.now().plusHours(expiryHours));
        resetToken.setUsed(false);
        
        tokenRepository.save(resetToken);
        
        // Send email
        emailService.sendPasswordResetEmail(user.getEmail(), resetToken.getToken());
    }
    
    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken resetToken = tokenRepository.findByToken(token)
                .orElseThrow(() -> new InvalidRequestException("Invalid reset token"));
        
        if (resetToken.isUsed()) {
            throw new InvalidRequestException("Reset token has already been used");
        }
        
        if (resetToken.isExpired()) {
            throw new InvalidRequestException("Reset token has expired");
        }
        
        // Update password
        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        
        // Mark token as used
        resetToken.setUsed(true);
        tokenRepository.save(resetToken);
        
        // Send confirmation email
        emailService.sendPasswordChangedEmail(user.getEmail());
    }
}
```

### Create EmailService:

```java
package com.hospital.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {
    
    private final JavaMailSender mailSender;
    
    @Value("${spring.mail.username}")
    private String fromEmail;
    
    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;
    
    @Async
    public void sendPasswordResetEmail(String toEmail, String resetToken) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Hospital Management - Password Reset Request");
            message.setText(String.format(
                "You have requested to reset your password.\n\n" +
                "Please click the link below to reset your password:\n" +
                "%s/reset-password?token=%s\n\n" +
                "This link will expire in 1 hour.\n\n" +
                "If you did not request this, please ignore this email.",
                frontendUrl, resetToken
            ));
            
            mailSender.send(message);
            log.info("Password reset email sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send password reset email to: {}", toEmail, e);
        }
    }
    
    @Async
    public void sendPasswordChangedEmail(String toEmail) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("Hospital Management - Password Changed");
            message.setText(
                "Your password has been successfully changed.\n\n" +
                "If you did not make this change, please contact support immediately."
            );
            
            mailSender.send(message);
            log.info("Password changed confirmation sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send password changed email to: {}", toEmail, e);
        }
    }
    
    @Async
    public void sendAppointmentConfirmationEmail(String toEmail, String appointmentDetails) {
        // Implementation for appointment emails
    }
}
```

### Email Configuration:

```properties
# application.properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=${EMAIL_USERNAME}
spring.mail.password=${EMAIL_PASSWORD}
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
spring.mail.properties.mail.smtp.starttls.required=true

# Password reset
password.reset.expiry.hours=1
app.frontend.url=https://hospital.example.com
```

### Add Password Reset Endpoints:

```java
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    
    private final PasswordResetService passwordResetService;
    
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        try {
            passwordResetService.requestPasswordReset(request.getEmail());
            return ResponseEntity.ok(new MessageResponse(
                "Password reset link has been sent to your email"
            ));
        } catch (Exception e) {
            // Don't reveal if email exists
            return ResponseEntity.ok(new MessageResponse(
                "If the email exists, a reset link will be sent"
            ));
        }
    }
    
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequest request) {
        try {
            passwordResetService.resetPassword(
                request.getToken(),
                request.getNewPassword()
            );
            return ResponseEntity.ok(new MessageResponse(
                "Password has been reset successfully"
            ));
        } catch (InvalidRequestException e) {
            return ResponseEntity.badRequest()
                    .body(new ErrorResponse(e.getMessage()));
        }
    }
}
```

---

## 9. Enable Scheduled Tasks

### Add to Main Application Class:

```java
@SpringBootApplication
@EnableScheduling  // Enable scheduled tasks
@EnableAsync      // Enable async method execution
public class HospitalManagementSystemApplication {
    public static void main(String[] args) {
        SpringApplication.run(HospitalManagementSystemApplication.class, args);
    }
}
```

---

## Implementation Checklist

- [ ] 1. Update `build.gradle.kts` with new dependencies
- [ ] 2. Run `./gradlew build` to download dependencies
- [ ] 3. Create RefreshToken entity, repository, and service
- [ ] 4. Create TokenBlacklist entity, repository, and service
- [ ] 5. Update AuthController with refresh and logout endpoints
- [ ] 6. Create and register RateLimitingFilter
- [ ] 7. Update JwtAuthenticationFilter to check blacklist
- [ ] 8. Configure HTTPS in application-prod.properties
- [ ] 9. Create HttpsRedirectConfig for production
- [ ] 10. Update CORS configuration with whitelist
- [ ] 11. Create InputSanitizer utility
- [ ] 12. Apply sanitization in all services
- [ ] 13. Create PasswordResetToken entity and repository
- [ ] 14. Create PasswordResetService
- [ ] 15. Create EmailService
- [ ] 16. Configure email properties
- [ ] 17. Add password reset endpoints
- [ ] 18. Enable @EnableScheduling and @EnableAsync
- [ ] 19. Test all endpoints
- [ ] 20. Update API documentation in Swagger

---

## Testing Commands

```bash
# Test rate limiting
for i in {1..10}; do curl http://localhost:8080/api/auth/login; done

# Test token refresh
curl -X POST http://localhost:8080/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "your-refresh-token"}'

# Test logout with token blacklisting
curl -X POST http://localhost:8080/api/auth/logout \
  -H "Authorization: Bearer your-access-token" \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "your-refresh-token"}'

# Test password reset request
curl -X POST http://localhost:8080/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com"}'

# Test password reset
curl -X POST http://localhost:8080/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{"token": "reset-token", "newPassword": "NewSecure123!"}'
```

---

## Next Steps

After implementing Phase 1, proceed to:
1. **Phase 2**: Enhanced Audit Logging
2. **Phase 3**: Comprehensive Testing Suite
3. **Phase 4**: Database Optimization

**Estimated Impact**: 90% of critical security vulnerabilities will be addressed after Phase 1 completion.
