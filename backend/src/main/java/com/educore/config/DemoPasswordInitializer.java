package com.educore.config;

import com.educore.identity.domain.User;
import com.educore.identity.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Resets known synthetic demo account passwords on startup.
 * Enabled only for local/docker demo profiles — never production.
 */
@Component
@Profile({"local", "docker"})
public class DemoPasswordInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoPasswordInitializer.class);
    public static final String DEMO_PASSWORD = "EduCore@2026!";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DemoPasswordInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        List<String> demoEmails = List.of(
                "admin@educore.local",
                "registrar@educore.local",
                "lecturer@educore.local",
                "student@educore.local",
                "finance@educore.local",
                "admission@educore.local",
                "uniadmin@educore.local",
                "dean@educore.local",
                "depthead@educore.local",
                "exam@educore.local",
                "hr@educore.local",
                "librarian@educore.local",
                "research@educore.local",
                "auditor@educore.local",
                "sara.student@educore.local",
                "sam.student@educore.local",
                "nina.student@educore.local"
        );

        String encoded = passwordEncoder.encode(DEMO_PASSWORD);
        int updated = 0;
        for (String email : demoEmails) {
            User user = userRepository.findByEmailIgnoreCase(email).orElse(null);
            if (user == null) {
                continue;
            }
            if (!passwordEncoder.matches(DEMO_PASSWORD, user.getPasswordHash())) {
                user.setPasswordHash(encoded);
                userRepository.save(user);
                updated++;
            }
        }
        if (updated > 0) {
            log.info("Synchronized demo passwords for {} accounts", updated);
        }
    }
}
