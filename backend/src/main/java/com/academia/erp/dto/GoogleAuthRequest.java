package com.academia.erp.dto;

import jakarta.validation.constraints.NotBlank;

public record GoogleAuthRequest(@NotBlank(message = "Google credential token is required") String idToken) {
}
