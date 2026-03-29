package com.hospital.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Service for sending emails asynchronously.
 * Handles appointment confirmations, password resets, and notifications.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:noreply@hospital.com}")
    private String fromEmail;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @Value("${app.name:Hospital Management System}")
    private String appName;

    /**
     * Send password reset email with secure token.
     */
    @Async
    public void sendPasswordResetEmail(String toEmail, String resetToken) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject(appName + " - Password Reset Request");
            message.setText(String.format(
                    "Dear User,\n\n" +
                            "You have requested to reset your password for %s.\n\n" +
                            "Please click the link below to reset your password:\n" +
                            "%s/reset-password?token=%s\n\n" +
                            "This link will expire in 1 hour.\n\n" +
                            "If you did not request this, please ignore this email and your password will remain unchanged.\n\n"
                            +
                            "For security reasons, do not share this link with anyone.\n\n" +
                            "Best regards,\n" +
                            "%s Team",
                    appName, frontendUrl, resetToken, appName));

            mailSender.send(message);
            log.info("Password reset email sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send password reset email to: {}", toEmail, e);
            // Don't throw exception - email failure shouldn't break the flow
        }
    }

    /**
     * Send password changed confirmation email.
     */
    @Async
    public void sendPasswordChangedEmail(String toEmail) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject(appName + " - Password Changed Successfully");
            message.setText(String.format(
                    "Dear User,\n\n" +
                            "Your password has been successfully changed for %s.\n\n" +
                            "If you did not make this change, please contact our support team immediately " +
                            "as your account may be compromised.\n\n" +
                            "Security Tips:\n" +
                            "- Never share your password with anyone\n" +
                            "- Use a strong, unique password\n" +
                            "- Enable two-factor authentication if available\n\n" +
                            "Best regards,\n" +
                            "%s Team",
                    appName, appName));

            mailSender.send(message);
            log.info("Password changed confirmation sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send password changed email to: {}", toEmail, e);
        }
    }

    /**
     * Send appointment confirmation email.
     */
    @Async
    public void sendAppointmentConfirmationEmail(String toEmail, String patientName,
            String doctorName, LocalDate date,
            LocalTime time) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject(appName + " - Appointment Confirmed");
            message.setText(String.format(
                    "Dear %s,\n\n" +
                            "Your appointment has been confirmed!\n\n" +
                            "Appointment Details:\n" +
                            "- Doctor: Dr. %s\n" +
                            "- Date: %s\n" +
                            "- Time: %s\n\n" +
                            "Please arrive 15 minutes early for check-in.\n\n" +
                            "If you need to reschedule or cancel, please contact us at least 24 hours in advance.\n\n" +
                            "Best regards,\n" +
                            "%s Team",
                    patientName, doctorName, date, time, appName));

            mailSender.send(message);
            log.info("Appointment confirmation email sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send appointment confirmation email to: {}", toEmail, e);
        }
    }

    /**
     * Send appointment reminder email (24 hours before).
     */
    @Async
    public void sendAppointmentReminderEmail(String toEmail, String patientName,
            String doctorName, LocalDate date,
            LocalTime time) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject(appName + " - Appointment Reminder");
            message.setText(String.format(
                    "Dear %s,\n\n" +
                            "This is a reminder for your upcoming appointment:\n\n" +
                            "Appointment Details:\n" +
                            "- Doctor: Dr. %s\n" +
                            "- Date: %s (Tomorrow)\n" +
                            "- Time: %s\n\n" +
                            "Please remember to:\n" +
                            "- Arrive 15 minutes early\n" +
                            "- Bring your ID and insurance card\n" +
                            "- Bring any relevant medical records\n\n" +
                            "See you tomorrow!\n\n" +
                            "Best regards,\n" +
                            "%s Team",
                    patientName, doctorName, date, time, appName));

            mailSender.send(message);
            log.info("Appointment reminder email sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send appointment reminder email to: {}", toEmail, e);
        }
    }

    /**
     * Send appointment cancellation email.
     */
    @Async
    public void sendAppointmentCancellationEmail(String toEmail, String patientName,
            String doctorName, LocalDate date,
            LocalTime time, String reason) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject(appName + " - Appointment Cancelled");
            message.setText(String.format(
                    "Dear %s,\n\n" +
                            "Your appointment has been cancelled.\n\n" +
                            "Cancelled Appointment Details:\n" +
                            "- Doctor: Dr. %s\n" +
                            "- Date: %s\n" +
                            "- Time: %s\n" +
                            "- Reason: %s\n\n" +
                            "If you would like to schedule a new appointment, please contact us.\n\n" +
                            "Best regards,\n" +
                            "%s Team",
                    patientName, doctorName, date, time,
                    reason != null ? reason : "Not specified", appName));

            mailSender.send(message);
            log.info("Appointment cancellation email sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send appointment cancellation email to: {}", toEmail, e);
        }
    }

    /**
     * Send email verification email for new registrations.
     */
    @Async
    public void sendEmailVerificationEmail(String toEmail, String verificationToken) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject(appName + " - Verify Your Email");
            message.setText(String.format(
                    "Welcome to %s!\n\n" +
                            "Please verify your email address by clicking the link below:\n" +
                            "%s/verify-email?token=%s\n\n" +
                            "This link will expire in 24 hours.\n\n" +
                            "If you did not create this account, please ignore this email.\n\n" +
                            "Best regards,\n" +
                            "%s Team",
                    appName, frontendUrl, verificationToken, appName));

            mailSender.send(message);
            log.info("Email verification sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send email verification to: {}", toEmail, e);
        }
    }
}
