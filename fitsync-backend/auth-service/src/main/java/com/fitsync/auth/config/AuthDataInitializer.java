package com.fitsync.auth.config;

import com.fitsync.auth.entity.Role;
import com.fitsync.auth.entity.User;
import com.fitsync.auth.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AuthDataInitializer implements CommandLineRunner {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;

    public AuthDataInitializer(UserRepository repository,
                               PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        if (repository.count() > 0)
            return;

        createUser("admin", "admin@fitsync.com", "Admin@123", Role.ADMIN);
        createUser("staff", "staff@fitsync.com", "Staff@123", Role.STAFF);

        createUser("rahul", "rahul@gmail.com", "Rahul@123", Role.MEMBER);
        createUser("priya", "priya@gmail.com", "Priya@123", Role.MEMBER);
        createUser("arjun", "arjun@gmail.com", "Arjun@123", Role.MEMBER);
        createUser("sneha", "sneha@gmail.com", "Sneha@123", Role.MEMBER);
        createUser("karthik", "karthik@gmail.com", "Karthik@123", Role.MEMBER);
        createUser("rohit", "rohit@gmail.com", "Rohit@123", Role.MEMBER);
        createUser("ananya", "ananya@gmail.com", "Ananya@123", Role.MEMBER);
        createUser("vikram", "vikram@gmail.com", "Vikram@123", Role.MEMBER);
        createUser("deepika", "deepika@gmail.com", "Deepika@123", Role.MEMBER);
        createUser("pooja", "pooja@gmail.com", "Pooja@123", Role.MEMBER);
        createUser("harsha", "harsha@gmail.com", "Harsha@123", Role.MEMBER);
        createUser("saikiran", "saikiran@gmail.com", "Saikiran@123", Role.MEMBER);
        createUser("nikhil", "nikhil@gmail.com", "Nikhil2123", Role.MEMBER);
        createUser("aakash", "aakash@gmail.com", "Aakash2123", Role.MEMBER);
        createUser("neha", "neha@gmail.com", "Neha@123", Role.MEMBER);

        System.out.println("========== Demo Users Created ==========");
    }

    private void createUser(String username,
                            String email,
                            String password,
                            Role role) {

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(role);
        user.setEnabled(true);

        repository.save(user);
    }
}