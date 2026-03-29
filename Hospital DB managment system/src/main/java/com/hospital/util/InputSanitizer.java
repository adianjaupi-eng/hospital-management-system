package com.hospital.util;

import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;
import org.owasp.encoder.Encode;
import org.springframework.stereotype.Component;

/**
 * Utility for sanitizing user input to prevent XSS attacks.
 * Uses OWASP Encoder and JSoup for comprehensive protection.
 */
@Component
public class InputSanitizer {

    /**
     * Remove all HTML tags and scripts from input.
     * Use for plain text fields like names, addresses, etc.
     */
    public String sanitizeText(String input) {
        if (input == null) {
            return null;
        }
        // Remove all HTML tags and decode HTML entities
        return Jsoup.clean(input, Safelist.none());
    }

    /**
     * Allow basic formatting for rich text content.
     * Use for medical notes, descriptions, etc.
     * Allows: bold, italic, underline, paragraphs, line breaks
     */
    public String sanitizeRichText(String input) {
        if (input == null) {
            return null;
        }
        // Allow only safe HTML tags for formatting
        Safelist safelist = Safelist.basic()
                .addTags("p", "br", "strong", "em", "u", "h1", "h2", "h3")
                .addAttributes("p", "class")
                .addAttributes("span", "class");

        return Jsoup.clean(input, safelist);
    }

    /**
     * Encode text for safe display in HTML context.
     * Use when displaying user input in HTML pages.
     */
    public String encodeForHtml(String input) {
        if (input == null) {
            return null;
        }
        return Encode.forHtml(input);
    }

    /**
     * Encode text for safe use in HTML attributes.
     */
    public String encodeForHtmlAttribute(String input) {
        if (input == null) {
            return null;
        }
        return Encode.forHtmlAttribute(input);
    }

    /**
     * Encode text for safe use in JavaScript context.
     */
    public String encodeForJavaScript(String input) {
        if (input == null) {
            return null;
        }
        return Encode.forJavaScript(input);
    }

    /**
     * Sanitize and validate email address.
     */
    public String sanitizeEmail(String email) {
        if (email == null) {
            return null;
        }

        email = email.trim().toLowerCase();

        // Basic email validation regex
        String emailRegex = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";
        if (!email.matches(emailRegex)) {
            throw new IllegalArgumentException("Invalid email format");
        }

        // Additional check for common attacks
        if (email.contains("<") || email.contains(">") || email.contains("\"")) {
            throw new IllegalArgumentException("Email contains invalid characters");
        }

        return email;
    }

    /**
     * Sanitize phone number - keep only numbers and +.
     */
    public String sanitizePhoneNumber(String phone) {
        if (phone == null) {
            return null;
        }
        // Remove all characters except numbers, +, -, (, ), and spaces
        String cleaned = phone.replaceAll("[^0-9+\\-() ]", "");

        // Remove excess spaces
        return cleaned.replaceAll("\\s+", " ").trim();
    }

    /**
     * Sanitize numeric ID inputs.
     */
    public String sanitizeNumeric(String input) {
        if (input == null) {
            return null;
        }
        // Keep only digits
        return input.replaceAll("[^0-9]", "");
    }

    /**
     * Sanitize alphanumeric inputs (like usernames).
     */
    public String sanitizeAlphanumeric(String input) {
        if (input == null) {
            return null;
        }
        // Keep only letters, numbers, underscores, and hyphens
        return input.replaceAll("[^a-zA-Z0-9_-]", "");
    }

    /**
     * Sanitize URL to prevent javascript: and data: protocol attacks.
     */
    public String sanitizeUrl(String url) {
        if (url == null) {
            return null;
        }

        url = url.trim().toLowerCase();

        // Block dangerous protocols
        if (url.startsWith("javascript:") || url.startsWith("data:") ||
                url.startsWith("vbscript:") || url.startsWith("file:")) {
            throw new IllegalArgumentException("Invalid URL protocol");
        }

        // Allow only http, https, and relative URLs
        if (!url.startsWith("http://") && !url.startsWith("https://") && !url.startsWith("/")) {
            throw new IllegalArgumentException("URL must start with http://, https://, or /");
        }

        return url;
    }

    /**
     * Sanitize file names to prevent directory traversal attacks.
     */
    public String sanitizeFileName(String fileName) {
        if (fileName == null) {
            return null;
        }

        // Remove path separators and parent directory references
        fileName = fileName.replaceAll("[/\\\\]", "");
        fileName = fileName.replaceAll("\\.\\.", "");

        // Allow only alphanumeric, dots, hyphens, and underscores
        fileName = fileName.replaceAll("[^a-zA-Z0-9._-]", "");

        // Prevent files starting with dot (hidden files)
        if (fileName.startsWith(".")) {
            fileName = fileName.substring(1);
        }

        return fileName;
    }

    /**
     * Validate and sanitize date string (YYYY-MM-DD format).
     */
    public String sanitizeDate(String date) {
        if (date == null) {
            return null;
        }

        // Allow only digits and hyphens
        String cleaned = date.replaceAll("[^0-9-]", "");

        // Validate format
        if (!cleaned.matches("\\d{4}-\\d{2}-\\d{2}")) {
            throw new IllegalArgumentException("Date must be in YYYY-MM-DD format");
        }

        return cleaned;
    }

    /**
     * Validate and sanitize time string (HH:MM format).
     */
    public String sanitizeTime(String time) {
        if (time == null) {
            return null;
        }

        // Allow only digits and colons
        String cleaned = time.replaceAll("[^0-9:]", "");

        // Validate format
        if (!cleaned.matches("\\d{2}:\\d{2}")) {
            throw new IllegalArgumentException("Time must be in HH:MM format");
        }

        return cleaned;
    }
}
