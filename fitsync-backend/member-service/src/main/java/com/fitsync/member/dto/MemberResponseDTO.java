package com.fitsync.member.dto;

public class MemberResponseDTO {

    private Long id;
    private String name;
    private String email;
    private String membershipStatus;

    public MemberResponseDTO() {}

    public MemberResponseDTO(Long id, String name, String email, String membershipStatus) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.membershipStatus = membershipStatus;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getMembershipStatus() { return membershipStatus; }
}