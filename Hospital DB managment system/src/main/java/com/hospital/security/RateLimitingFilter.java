package com.hospital.security;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.Refill;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Rate limiting filter to prevent brute force attacks and API abuse.
 * Uses token bucket algorithm with different limits for different endpoints.
 */
@Component
@Slf4j
public class RateLimitingFilter extends OncePerRequestFilter {

    // Cache buckets per client identifier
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
                    "{\"error\": \"Too many requests. Please try again later.\", " +
                            "\"status\": 429}");

            log.warn("Rate limit exceeded for client: {} on endpoint: {}",
                    key, request.getRequestURI());
        }
    }

    /**
     * Resolve or create bucket for the client with appropriate limits.
     */
    private Bucket resolveBucket(String key, HttpServletRequest request) {
        return cache.computeIfAbsent(key, k -> {
            String uri = request.getRequestURI();

            // Stricter limits for authentication endpoints
            if (uri.contains("/api/auth/login")) {
                // Login: 5 attempts per minute (prevents brute force)
                return createBucket(5, Duration.ofMinutes(1));
            } else if (uri.contains("/api/auth/register")) {
                // Registration: 3 per hour (prevents spam accounts)
                return createBucket(3, Duration.ofHours(1));
            } else if (uri.contains("/api/auth/forgot-password")) {
                // Password reset: 3 per hour (prevents email spam)
                return createBucket(3, Duration.ofHours(1));
            } else if (uri.contains("/api/auth")) {
                // Other auth endpoints: 10 per minute
                return createBucket(10, Duration.ofMinutes(1));
            } else {
                // General API endpoints: 100 per minute
                return createBucket(100, Duration.ofMinutes(1));
            }
        });
    }

    /**
     * Create a bucket with specified capacity and refill rate.
     */
    private Bucket createBucket(long capacity, Duration period) {
        Bandwidth limit = Bandwidth.classic(capacity, Refill.intervally(capacity, period));
        return Bucket.builder()
                .addLimit(limit)
                .build();
    }

    /**
     * Generate unique identifier for the client.
     * Combines IP address and User-Agent for better tracking.
     */
    private String getClientIdentifier(HttpServletRequest request) {
        String ip = getClientIP(request);
        String userAgent = request.getHeader("User-Agent");
        return ip + ":" + (userAgent != null ? Integer.toString(userAgent.hashCode()) : "unknown");
    }

    /**
     * Extract client IP address, considering proxies and load balancers.
     */
    private String getClientIP(HttpServletRequest request) {
        // Check for proxy headers
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader != null && !xfHeader.isEmpty()) {
            // X-Forwarded-For can contain multiple IPs, take the first one
            return xfHeader.split(",")[0].trim();
        }

        String xRealIP = request.getHeader("X-Real-IP");
        if (xRealIP != null && !xRealIP.isEmpty()) {
            return xRealIP;
        }

        // Fall back to remote address
        return request.getRemoteAddr();
    }

    /**
     * Skip rate limiting for health check and actuator endpoints.
     */
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return path.contains("/actuator/") ||
                path.contains("/health") ||
                path.contains("/swagger-ui") ||
                path.contains("/v3/api-docs");
    }
}
