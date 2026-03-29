package com.hospital.aspect;

import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Aspect
@Component
public class AuditLogAspect {

    private static final Logger logger = LoggerFactory.getLogger(AuditLogAspect.class);

    // Logs any method execution in service layer that returns data (Read)
    @AfterReturning(pointcut = "execution(* com.hospital.service.*.get*(..))", returning = "result")
    public void logReadAccess(JoinPoint joinPoint, Object result) {
        String methodName = joinPoint.getSignature().getName();
        String className = joinPoint.getTarget().getClass().getSimpleName();
        logger.info("AUDIT LOG | READ | {} | {} | User: {} | Timestamp: {}",
                className, methodName, "SYSTEM", LocalDateTime.now());
    }

    // Logs any method execution in service layer that modifies data (Write)
    @AfterReturning(pointcut = "execution(* com.hospital.service.*.create*(..)) || execution(* com.hospital.service.*.update*(..)) || execution(* com.hospital.service.*.delete*(..))", returning = "result")
    public void logWriteAccess(JoinPoint joinPoint, Object result) {
        String methodName = joinPoint.getSignature().getName();
        String className = joinPoint.getTarget().getClass().getSimpleName();
        logger.info("AUDIT LOG | WRITE | {} | {} | User: {} | Timestamp: {}",
                className, methodName, "SYSTEM", LocalDateTime.now());
    }
}
