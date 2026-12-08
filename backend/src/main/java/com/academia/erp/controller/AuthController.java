package com.academia.erp.controller;

import com.academia.erp.dto.AuthResponse;
import com.academia.erp.dto.GoogleAuthRequest;
import com.academia.erp.service.GoogleAuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final GoogleAuthService googleAuthService;

    public AuthController(GoogleAuthService googleAuthService) {
        this.googleAuthService = googleAuthService;
    }

    @PostMapping("/google")
    public AuthResponse login(@Valid @RequestBody GoogleAuthRequest request) {
        return googleAuthService.authenticate(request.idToken());
    }
}
