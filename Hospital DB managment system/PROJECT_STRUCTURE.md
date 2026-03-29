# Hospital Management System - Production-Ready Architecture

## Project Overview
A comprehensive Hospital Management System built with Spring Boot backend and React frontend, featuring JWT authentication, RBAC, and modern UI components.

## Backend Architecture (Spring Boot 3.2.0)

### Database Schema Design

#### Core Entities with Enhanced Relationships

**Users Table**
- Enhanced with RBAC support, account locking, email verification
- Links to Patient/Doctor/Staff via associated_id and associated_type
- Fields: username, email, password, role, isActive, failedLoginAttempts, accountLockedUntil

**Patients Table** 
- Enhanced with medical history, allergies, emergency contacts
- Gender enum, blood type, comprehensive demographics
- One-to-one relationship with Users table

**Doctors Table**
- Enhanced with qualifications, experience, consultation fees
- Available hours, active status, department relationships
- One-to-one relationship with Users table

**Appointments Table**
- Enhanced status management (Scheduled, Confirmed, In Progress, Completed, Cancelled, No Show)
- Check-in/check-out timestamps, cancellation reasons
- Audit fields (created_by, rescheduled_from)

**Medical Records Table**
- Comprehensive patient medical history
- Links to prescriptions and billing
- Doctor-patient relationship tracking

### Security Configuration

#### JWT Authentication & RBAC
- **CustomUserDetails**: Enhanced user details with role-based authorities
- **SecurityConfig**: Method-level security with role-based endpoint protection
- **Roles**: ADMIN, DOCTOR, PATIENT, NURSE, RECEPTIONIST
- **Endpoint Security**:
  - `/api/admin/**` - ADMIN only
  - `/api/doctors/**` - DOCTOR role
  - `/api/patients/**` - PATIENT role
  - `/api/appointments/**` - DOCTOR, PATIENT, ADMIN
  - `/api/medical-records/**` - DOCTOR, ADMIN

#### Enhanced Controllers
- **EnhancedPatientController**: CRUD operations with role-based access
- **EnhancedAppointmentController**: Full appointment lifecycle management
- **Custom Validators**: AppointmentValidator with business logic validation

### API Design Patterns

#### RESTful Endpoints
```
POST   /api/appointments                    - Book appointment
GET    /api/appointments/{id}               - Get appointment details
PATCH  /api/appointments/{id}/cancel        - Cancel appointment
PATCH  /api/appointments/{id}/confirm       - Confirm appointment
PATCH  /api/appointments/{id}/checkin       - Check-in patient
PATCH  /api/appointments/{id}/complete      - Complete appointment
GET    /api/appointments/available-slots   - Get available slots
GET    /api/appointments/my-appointments    - Current user appointments
```

#### Validation & Error Handling
- Bean validation with custom validators
- Global exception handling
- Proper HTTP status codes
- Detailed error messages

## Frontend Architecture (React 18 + TypeScript)

### Modern UI Components

#### Dashboard Layout
- **Responsive Design**: Mobile-first with Tailwind CSS
- **Role-Based UI**: Different layouts for ADMIN, DOCTOR, PATIENT
- **Real-time Stats**: Patient counts, appointment metrics
- **Quick Actions**: Context-sensitive based on user role

#### Component Structure
```
src/components/
├── Dashboard/
│   └── DashboardLayout.tsx          # Main dashboard with stats
├── Appointment/
│   └── BookAppointmentForm.tsx      # Appointment booking flow
├── ui/                              # Reusable UI components
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── Badge.tsx
│   └── Input.tsx
```

### State Management

#### Redux Toolkit Setup
- **store/index.ts**: Centralized store configuration
- **slices/authSlice.ts**: Authentication state management
- **slices/patientSlice.ts**: Patient data management
- **slices/appointmentSlice.ts**: Appointment state
- **slices/doctorSlice.ts**: Doctor data
- **slices/uiSlice.ts**: UI state (loading, modals, etc.)

#### Context API Integration
- **AuthContext**: Existing authentication context
- **ThemeContext**: Theme management (light/dark mode)
- **NotificationContext**: Toast notifications

### Form Validation

#### React Hook Form + Zod
- **BookAppointmentForm**: Comprehensive validation
- **Schema Validation**: Zod schemas for type safety
- **Real-time Validation**: Immediate feedback
- **Custom Validators**: Business logic validation

#### Validation Features
- Patient/Doctor selection with search
- Date/time validation with doctor availability
- Duplicate appointment prevention
- Working hours validation

## Technology Stack

### Backend
- **Spring Boot 3.2.0** - Main framework
- **Spring Security 6** - Authentication & authorization
- **Spring Data JPA** - Database operations
- **MySQL 8.0** - Production database
- **JWT (jjwt)** - Token-based authentication
- **Lombok** - Code generation
- **Swagger/OpenAPI** - API documentation
- **Bean Validation** - Input validation

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **Redux Toolkit** - State management
- **React Router** - Navigation
- **Axios** - HTTP client
- **Lucide React** - Icons

## Production Features

### Security
- JWT token-based authentication
- Role-based access control (RBAC)
- Password encryption with BCrypt
- Account locking after failed attempts
- CORS configuration
- Input validation and sanitization

### Performance
- Database indexing on foreign keys
- Pagination for large datasets
- Lazy loading for relationships
- Optimized queries with JPA
- Frontend code splitting
- Image optimization

### Scalability
- Microservice-ready architecture
- Stateless authentication
- Database connection pooling
- Caching strategies
- Load balancing ready

### Monitoring & Logging
- Comprehensive error handling
- Audit trails for sensitive operations
- Performance monitoring ready
- Health check endpoints

## Deployment Architecture

### Docker Configuration
```yaml
services:
  app:
    build: .
    ports:
      - "8080:8080"
    environment:
      - SPRING_PROFILES_ACTIVE=prod
    depends_on:
      - db
  
  db:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: hospital_db
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD}
    volumes:
      - mysql_data:/var/lib/mysql
```

### Environment Variables
- Database credentials
- JWT secret keys
- Email service configuration
- File storage paths

## Development Workflow

### Backend Development
1. Entity design with proper relationships
2. Repository layer with custom queries
3. Service layer with business logic
4. Controller layer with validation
5. Security configuration
6. Integration testing

### Frontend Development
1. Component design with TypeScript
2. State management setup
3. Form validation implementation
4. API integration
5. Responsive design
6. User testing

### Testing Strategy
- Unit tests for business logic
- Integration tests for APIs
- E2E tests for critical flows
- Security testing for authentication
- Performance testing for load

## Future Enhancements

### Backend
- Microservice decomposition
- Event-driven architecture
- Caching with Redis
- Message queues for async processing
- Advanced analytics and reporting

### Frontend
- Progressive Web App (PWA)
- Offline functionality
- Real-time notifications
- Mobile app development
- Advanced charts and visualizations

## Key Code Examples

### Enhanced Security Configuration
```java
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/admin/**").hasRole("ADMIN")
            .requestMatchers("/api/doctors/**").hasRole("DOCTOR")
            .requestMatchers("/api/appointments/**").hasAnyRole("DOCTOR", "PATIENT", "ADMIN")
            .anyRequest().authenticated());
        return http.build();
    }
}
```

### Modern Dashboard Component
```tsx
export const DashboardLayout: React.FC<DashboardProps> = ({
  stats, recentAppointments, userRole
}) => {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Responsive stat cards */}
        </div>
        
        {/* Recent Appointments & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Role-based content */}
        </div>
      </div>
    </div>
  );
};
```

This production-ready architecture provides a solid foundation for a scalable, secure, and maintainable Hospital Management System with modern development practices and comprehensive features.
