package com.fitsync.auth.dto;

public class AuthResponseDTO {

    private Long userId;
    private String username;
    private String email;
    private String role;
    private String token;
    private String tokenType;
    private String message;

    public AuthResponseDTO() {
    }

    public AuthResponseDTO(
            Long userId,
            String username,
            String email,
            String role,
            String token,
            String tokenType,
            String message
    ) {
        this.userId = userId;
        this.username = username;
        this.email = email;
        this.role = role;
        this.token = token;
        this.tokenType = tokenType;
        this.message = message;
    }

    public Long getUserId() {
        return userId;
    }

    public String getUsername() {
        return username;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public String getToken() {
        return token;
    }

    public String getTokenType() {
        return tokenType;
    }

    public String getMessage() {
        return message;
    }
}