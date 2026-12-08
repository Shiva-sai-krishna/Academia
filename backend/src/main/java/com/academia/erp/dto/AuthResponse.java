package com.academia.erp.dto;

public record AuthResponse(String token, String email, String fullName, String department, String role) {
}
