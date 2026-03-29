# Hospital Management System

A production-ready Hospital Management System built with Spring Boot backend and React frontend, featuring comprehensive patient management, appointment scheduling, and role-based access control.

## 🚀 Features

### Backend (Spring Boot 3.2.0)
- **JWT Authentication & RBAC**: Secure token-based authentication with role-based access control
- **Normalized Database Schema**: Optimized MySQL database with proper relationships
- **RESTful APIs**: Comprehensive CRUD operations with validation
- **Input Validation**: Bean validation with custom validators
- **Error Handling**: Global exception handling with proper HTTP status codes
- **API Documentation**: Swagger/OpenAPI integration
- **Audit Trail**: Comprehensive logging and tracking

### Frontend (React 18 + TypeScript)
- **Modern UI**: Responsive design with Tailwind CSS
- **Form Validation**: React Hook Form with Zod schemas
- **State Management**: Redux Toolkit for efficient state handling
- **Role-Based UI**: Dynamic interfaces based on user roles
- **Real-time Updates**: Live dashboard with statistics
- **Mobile Responsive**: Optimized for all device sizes

## 📋 System Requirements

### Backend
- Java 17+
- Maven 3.6+
- MySQL 8.0+
- Spring Boot 3.2.0

### Frontend
- Node.js 16+
- npm or yarn
- React 18
- TypeScript 4+

## 🛠️ Installation

### Backend Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd hospital-management-system
```

2. **Database Setup**
```bash
# Start MySQL using Docker Compose
docker-compose up -d

# Or manually create database
CREATE DATABASE hospital_db;
```

3. **Configure Application**
```bash
# Copy and edit application properties
cp src/main/resources/application.properties.example src/main/resources/application.properties

# Update database credentials
spring.datasource.url=jdbc:mysql://localhost:3306/hospital_db
spring.datasource.username=root
spring.datasource.password=your_password
```

4. **Build and Run**
```bash
# Build the application
mvn clean install

# Run the application
mvn spring-boot:run
```

The backend will be available at `http://localhost:8080`

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd hospital-frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
```bash
cp .env.example .env

# Update API URL
REACT_APP_API_URL=http://localhost:8080/api
```

4. **Start development server**
```bash
npm start
```

The frontend will be available at `http://localhost:3000`

## 🏗️ Architecture Overview

### Database Schema

#### Core Entities
- **Users**: Authentication and authorization with RBAC
- **Patients**: Comprehensive patient information with medical history
- **Doctors**: Professional details and availability
- **Appointments**: Full lifecycle management with status tracking
- **Medical Records**: Patient medical history and treatments

#### Relationships
```
Users (1:1) → Patients/Doctors
Patients (1:N) → Appointments
Doctors (1:N) → Appointments
Appointments (1:N) → Medical Records
```

### API Endpoints

#### Authentication
```
POST /api/auth/login          - User login
POST /api/auth/register       - User registration
POST /api/auth/refresh        - Refresh token
GET  /api/auth/me            - Current user info
```

#### Patients
```
GET    /api/patients          - List patients (paginated)
POST   /api/patients          - Create patient
GET    /api/patients/{id}     - Get patient details
PUT    /api/patients/{id}     - Update patient
DELETE /api/patients/{id}     - Delete patient
GET    /api/patients/search   - Search patients
```

#### Appointments
```
GET    /api/appointments              - List appointments
POST   /api/appointments              - Book appointment
GET    /api/appointments/{id}         - Get appointment
PATCH  /api/appointments/{id}/cancel  - Cancel appointment
PATCH  /api/appointments/{id}/confirm - Confirm appointment
GET    /api/appointments/available-slots - Get available slots
```

### Frontend Components

#### Dashboard
- Real-time statistics
- Role-based quick actions
- Recent appointments overview
- Performance metrics

#### Appointment Management
- Interactive booking flow
- Calendar view
- Status management
- Doctor availability

#### Patient Management
- Comprehensive patient profiles
- Medical history tracking
- Search and filtering
- Appointment history

## 🔐 Security Features

### Authentication
- JWT token-based authentication
- Secure password hashing with BCrypt
- Account locking after failed attempts
- Session management

### Authorization
- Role-Based Access Control (RBAC)
- Method-level security
- Endpoint protection
- Data access restrictions

### Roles
- **ADMIN**: Full system access
- **DOCTOR**: Patient records and appointments
- **PATIENT**: Personal appointments and profile
- **RECEPTIONIST**: Appointment scheduling and patient registration
- **NURSE**: Patient care and medical records

## 📊 Key Features

### Appointment System
- Real-time availability checking
- Automated scheduling
- Status tracking (Scheduled, Confirmed, In Progress, Completed, Cancelled)
- Rescheduling with conflict detection
- Check-in/check-out functionality

### Patient Management
- Comprehensive demographic information
- Medical history and allergies
- Emergency contact details
- Appointment history
- Search and filtering capabilities

### Dashboard Analytics
- Patient statistics
- Appointment metrics
- Doctor availability
- Revenue tracking
- Performance indicators

## 🧪 Testing

### Backend Tests
```bash
# Run unit tests
mvn test

# Run integration tests
mvn test -P integration

# Generate test coverage report
mvn jacoco:report
```

### Frontend Tests
```bash
# Run unit tests
npm test

# Run E2E tests
npm run test:e2e

# Generate coverage report
npm run test:coverage
```

## 🚀 Deployment

### Docker Deployment
```bash
# Build and deploy with Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

### Production Configuration
- Environment-specific configurations
- Database connection pooling
- Caching strategies
- Load balancing support
- Monitoring and logging

## 📈 Performance Optimizations

### Backend
- Database indexing on foreign keys
- Pagination for large datasets
- Lazy loading for relationships
- Connection pooling
- Query optimization

### Frontend
- Code splitting and lazy loading
- Image optimization
- Bundle size optimization
- Caching strategies
- Performance monitoring

## 🔧 Development

### Code Quality
- ESLint and Prettier for frontend
- Checkstyle for backend
- Pre-commit hooks
- Automated code formatting

### Git Workflow
- Feature branch development
- Pull request reviews
- Automated CI/CD pipeline
- Semantic versioning

## 📚 Documentation

- [API Documentation](http://localhost:8080/swagger-ui.html) - Interactive API docs
- [Database Schema](docs/database-schema.md) - Detailed database design
- [Frontend Components](docs/components.md) - Component documentation
- [Deployment Guide](docs/deployment.md) - Production deployment

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the FAQ section

## 🔄 Version History

- **v2.0.0** - Production-ready refactor with enhanced security
- **v1.0.0** - Initial release with basic functionality

---

**Built with ❤️ for healthcare professionals**
