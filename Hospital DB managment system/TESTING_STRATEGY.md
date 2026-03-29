# Phase 3: Comprehensive Testing Strategy

## 🎯 Objective
Achieve **80%+ code coverage** and ensure all Phase 1 security features are working correctly through automated testing.

---

## 🧪 Service Layer Tests
We will mock Repositories and verify business logic.

### 1. `RefreshTokenServiceTest`
- [ ] **verifyAndRotate**:
    - Valid token → Returns new token, revokes old one
    - Revoked token → Throws `InvalidRequestException`
    - Expired token → Throws `InvalidRequestException`, deletes token
- [ ] **createRefreshToken**:
    - Creates new token with correct expiry
    - Deletes old tokens for user

### 2. `TokenBlacklistServiceTest`
- [ ] **blacklistToken**:
    - Valid token → Saves to DB with expiry
    - Already blacklisted → Skips
- [ ] **isBlacklisted**:
    - Returns true if in DB
    - Returns false if not

### 3. `PasswordResetServiceTest`
- [ ] **requestPasswordReset**:
    - Valid email → Creates token, sends email
    - Invalid email → Does nothing (security)
- [ ] **resetPassword**:
    - Valid token + password → Updates user password, marks token used
    - Invalid/Expired token → Throws exception
    - Weak password → Throws exception

### 4. `AuthServiceTest` (Integration)
- [ ] **Login**: Correct credentials → Returns JWT + Refresh Token
- [ ] **Login**: Locked account → Throws Exception
- [ ] **Rate Limiting**: 6th attempt → Returns 429 Too Many Requests

---

## 🛡️ Security Logic Tests

### 1. `RateLimitingFilterTest`
- [ ] Mock requests to `/api/auth/login`
- [ ] Send 5 requests → 200 OK
- [ ] Send 6th request → 429 Too Many Requests
- [ ] Verify standard API limits (100/min)

### 2. `InputSanitizerTest`
- [ ] **XSS Attack**: `<script>alert(1)</script>` → `&lt;script&gt;alert(1)&lt;/script&gt;`
- [ ] **SQL Injection**: `' OR '1'='1` → Sanitized
- [ ] **Email**: `invalid@` → Throws Exception

---

## 🔌 Controller Integration Tests (`MockMvc`)

### 1. `AuthControllerTest`
- [ ] `POST /login`: Verify JWT structure
- [ ] `POST /refresh`: Verify valid rotation
- [ ] `POST /logout`: Verify token added to blacklist

---

## 🛠️ implementation Plan

1. **Setup Test Config**: `TestSecurityConfig` to bypass full security for unit tests
2. **Create Base Test Class**: With common mocks
3. **Implement Unit Tests**: Using JUnit 5 + Mockito
4. **Implement Integration Tests**: Using `@SpringBootTest` + `MockMvc`

## 🚀 Commands
```bash
# Run all tests
./gradlew test

# Run specific test
./gradlew test --tests "com.hospital.service.RefreshTokenServiceTest"
```
