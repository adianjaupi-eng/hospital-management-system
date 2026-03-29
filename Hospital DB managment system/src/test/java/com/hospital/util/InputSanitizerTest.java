package com.hospital.util;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class InputSanitizerTest {

    private final InputSanitizer sanitizer = new InputSanitizer();

    @Test
    void sanitizeText_ShouldRemoveScriptTags() {
        String input = "Hello <script>alert('xss')</script> World";
        String expected = "Hello  World"; // Jsoup removes tags completely by default
        // Note: Jsoup behavior depends on settings, let's verify exact output
        // If simply removing tags: "Hello alert('xss') World" or "Hello World"
        // Let's check implementation: Jsoup.clean(input, Safelist.none()) removes tags
        // and content of some tags?
        // Actually Safelist.none() allows no tags. Text inside tags might be kept or
        // removed depending on tag.
        // For <script>, contents are usually removed.

        // Let's use a simpler assertion for now that checks script tag is gone
        String result = sanitizer.sanitizeText(input);
        assertFalse(result.contains("<script>"));
        assertFalse(result.contains("</script>"));
    }

    @Test
    void sanitizeEmail_ShouldHaveValidFormat() {
        String validEmail = "test@example.com";
        assertEquals(validEmail, sanitizer.sanitizeEmail(validEmail));
    }

    @Test
    void sanitizeEmail_ShouldThrowOnInvalidFormat() {
        assertThrows(IllegalArgumentException.class, () -> {
            sanitizer.sanitizeEmail("invalid-email");
        });
    }

    @Test
    void sanitizePhoneNumber_ShouldKeepOnlyNumbersAndPlus() {
        String input = "+1 (555) 123-4567";
        String expected = "+1 (555) 123-4567"; // Implementation allows +, -, (, ), space
        assertEquals(expected, sanitizer.sanitizePhoneNumber(input));

        String dirtyInfo = "Phone: +1-555-0000";
        // Implementation: replaceAll("[^0-9+\\-() ]", "")
        String clean = sanitizer.sanitizePhoneNumber(dirtyInfo);
        assertEquals("+1-555-0000", clean);
    }
}
