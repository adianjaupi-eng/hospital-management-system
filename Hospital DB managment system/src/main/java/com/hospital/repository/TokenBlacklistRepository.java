package com.hospital.repository;

import com.hospital.model.TokenBlacklist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.Instant;

/**
 * Repository for managing blacklisted tokens.
 */
@Repository
public interface TokenBlacklistRepository extends JpaRepository<TokenBlacklist, Long> {

    /**
     * Check if a token is blacklisted.
     */
    boolean existsByToken(String token);

    /**
     * Delete all expired tokens from the blacklist.
     * This cleanup prevents the table from growing indefinitely.
     */
    @Modifying
    @Query("DELETE FROM TokenBlacklist tb WHERE tb.expiryDate < :now")
    void deleteExpiredTokens(Instant now);
}
