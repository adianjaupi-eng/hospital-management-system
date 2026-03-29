# How to Run the Project

This guide provides quick instructions on how to start both the backend and frontend of the Hospital Management System.

## 1. Backend (Spring Boot)

The backend is configured with two profiles: `dev` (defaults to H2 database) and `prod` (uses MySQL).

### Prerequisites
- Java 17+
- Maven 3.6+
- MySQL (optional, for `prod` profile)

### Running with H2 (Easy Start)
By default, the application is set to the `dev` profile which uses an in-memory H2 database. No database setup is required.
```bash
mvn spring-boot:run
```

### Running with MySQL
1. Ensure MySQL is running and a database named `hospital_db` exists.
2. Update credentials in `src/main/resources/application.properties`.
3. Run with the `prod` profile:
```bash
mvn spring-boot:run -Dspring-boot.run.profiles=prod
```

The backend is available at: [http://localhost:8080](http://localhost:8080)

---

## 2. Frontend (React)

### Prerequisites
- Node.js 16+
- npm

### Setup and Run
1. Navigate to the frontend directory:
```bash
cd hospital-frontend
```
2. Install dependencies:
```bash
npm install
```
3. Start the development server:
```bash
npm start
```

The frontend is available at: [http://localhost:3000](http://localhost:3000)

---

## 🔐 Default Admin Credentials
- **Username**: `admin@hospital.com`
- **Password**: `admin123`
*(Note: These are standard defaults; check `schema.sql` or your initial data if they differ)*
