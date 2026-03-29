# 🚀 How to Run the Hospital Management System

This comprehensive guide will help you get the application up and running quickly.

---

## 📋 Prerequisites

- **Java 17** SDK installed
- **Docker & Docker Compose** (Recommended for easiest setup)
- **MySQL 8.0** (If running locally without Docker)

---

## ⚡ Option 1: Quick Start with Docker (Recommended)

This sets up the database, Redis (for caching), and the application automatically.

1. **Open a terminal** in the project root folder.
2. **Build and start information**:
   ```bash
   docker-compose up -d --build
   ```
3. **Wait** for containers to start (takes ~30-60s on first run).
4. **Access the application**:
   - API Docs (Swagger): [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
   - Health Check: [http://localhost:8080/actuator/health](http://localhost:8080/actuator/health)

---

## 🛠️ Option 2: Manual Development Setup (Gradle)

Use this method if you want to develop and debug the code.

### 1. Database Setup
You need a running MySQL instance.
- **Database Name**: `hospital_db`
- **Username**: `root`
- **Password**: `your_password` (Update in `src/main/resources/application.properties` if different)

**Tip**: You can start just the database with Docker:
```bash
docker-compose up -d db redis
```

### 2. Build the Project
```bash
# Windows
.\gradlew clean build -x test

# Linux/Mac
./gradlew clean build -x test
```

### 3. Run the Application
```bash
# Windows
.\gradlew bootRun

# Linux/Mac
./gradlew bootRun
```

---

## 🔑 Accessing the System

### API Documentation (Swagger UI)
The interactive API documentation is the best way to explore the system.
- **URL**: [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)

### Default Credentials
If you are running with the provided data:
- **Admin**: `admin` / `admin123`
- **Doctor**: `doctor` / `doctor123`

### Authentication Flow (New for Phase 1)
1. **Login**: `POST /api/auth/login` with credentials.
   - Returns: `accessToken` and `refreshToken`.
2. **Access Data**: Use `accessToken` in the `Authorization` header:
   - `Authorization: Bearer <your-access-token>`
3. **Refresh Token**: When access token expires (15 mins), use `POST /api/auth/refresh`.
   - Body: `{ "refreshToken": "<your-refresh-token>" }`
4. **Logout**: `POST /api/auth/logout`.
   - Headers: `Authorization: Bearer <access-token>`
   - Body: `{ "refreshToken": "<refresh-token>" }`

---

## 🔧 Troubleshooting

### ❌ Common Issue: "Cannot resolve symbol" in IDE
**Symptoms**: Red lines in IntelliJ/Eclipse/VS Code, even though `gradle build` works.
**Cause**: The IDE's cache is out of sync with the Gradle build.
**Solution**:
1. Run `.\gradlew eclipse` (if using Eclipse/VS Code).
2. Right-click project → **Gradle** → **Refresh Gradle Project**.
3. Or manually re-import the project.

### ❌ Application fails to start: "Connection refused"
**Cause**: Database is not running.
**Solution**: Ensure MySQL is up (`docker ps` to check) and connection settings in `application.properties` are correct.

### ❌ Token Issues
**Symptom**: 401 Unauthorized immediately after login.
**Cause**: Token might be invalid or blacklisted.
**Solution**: Login again to generate a fresh token pair.

---

## 🖥️ Frontend Setup (React)

The frontend is located in the `hospital-frontend` directory.

1. **Navigate to the directory**:
   ```bash
   cd hospital-frontend
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Start server**:
   ```bash
   npm start
   ```
4. **Access**: [http://localhost:3000](http://localhost:3000)

---

## 🧪 Running Tests

To verify the system is working correctly:

```bash
# Run all tests
.\gradlew test

# Run specific input sanitizer test (Proof of Concept)
.\gradlew test --tests "com.hospital.util.InputSanitizerTest"
```

---

## 📂 Project Structure

- `src/main/java`: Backend Source Code
- `src/main/resources`: Configuration & Properties
- `docker-compose.yml`: Container Orchestration
- `EXECUTIVE_SUMMARY.md`: Strategic Status Overview
- `PHASE_1_SECURITY_IMPLEMENTATION.md`: Implementation Details
