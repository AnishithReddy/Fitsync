package com.fitsync.member.config;

import com.fitsync.member.entity.Member;
import com.fitsync.member.repository.MemberRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class MemberDataInitializer implements CommandLineRunner {

    private final MemberRepository repository;

    public MemberDataInitializer(MemberRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {

        if (repository.count() > 0)
            return;

        add("Rahul Sharma", "rahul@gmail.com");
        add("Priya Reddy", "priya@gmail.com");
        add("Arjun Verma", "arjun@gmail.com");
        add("Sneha Iyer", "sneha@gmail.com");
        add("Karthik Rao", "karthik@gmail.com");
        add("Rohit Kumar", "rohit@gmail.com");
        add("Ananya Nair", "ananya@gmail.com");
        add("Vikram Singh", "vikram@gmail.com");
        add("Deepika Joshi", "deepika@gmail.com");
        add("Pooja Patel", "pooja@gmail.com");
        add("Harsha Reddy", "harsha@gmail.com");
        add("Sai Kiran", "saikiran@gmail.com");
        add("Nikhil Reddy", "nikhil@gmail.com");
        add("Aakash Mehta", "aakash@gmail.com");
        add("Neha Gupta", "neha@gmail.com");

        System.out.println("========== Demo Members Created ==========");
    }

    private void add(String name, String email) {

        Member member = new Member();
        member.setName(name);
        member.setEmail(email);
        member.setMembershipStatus("ACTIVE");

        repository.save(member);
    }
}