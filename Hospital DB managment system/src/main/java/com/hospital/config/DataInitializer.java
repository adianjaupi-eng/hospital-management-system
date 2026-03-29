package com.hospital.config;

import com.hospital.model.User;
import com.hospital.model.enums.Role;
import com.hospital.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.findByUsername("admin").isEmpty()) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@hospital.com");
            admin.setFirstName("Admin");
            admin.setLastName("User");
            admin.setPassword(passwordEncoder.encode("password"));
            admin.setRole(Role.ADMIN);
            admin.setIsActive(true);
            userRepository.save(admin);
            System.out.println("Default admin user created: admin / password");
        } else {
            // Ensure admin password is correct in case it was changed or encoded
            // differently
            User admin = userRepository.findByUsername("admin").get();
            admin.setPassword(passwordEncoder.encode("password"));
            admin.setIsActive(true); // Ensure account is active
            userRepository.save(admin);
            System.out.println("Admin user updated: admin / password");
        }
    }
}
