package com.academia.erp.service;

import com.academia.erp.dto.AuthResponse;
import com.academia.erp.entity.Employee;
import com.academia.erp.exception.InvalidGoogleTokenException;
import com.academia.erp.exception.UnregisteredEmployeeException;
import com.academia.erp.repository.EmployeeRepository;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.Locale;
import org.springframework.stereotype.Service;

@Service
public class GoogleAuthService {
    private final GoogleIdTokenVerifier verifier;
    private final EmployeeRepository employees;
    private final JwtService jwtService;

    public GoogleAuthService(GoogleIdTokenVerifier verifier, EmployeeRepository employees, JwtService jwtService) {
        this.verifier = verifier;
        this.employees = employees;
        this.jwtService = jwtService;
    }

    public AuthResponse authenticate(String credential) {
        GoogleIdToken idToken;
        try {
            idToken = verifier.verify(credential);
        } catch (GeneralSecurityException | IOException exception) {
            throw new InvalidGoogleTokenException();
        }
        if (idToken == null) {
            throw new InvalidGoogleTokenException();
        }

        GoogleIdToken.Payload payload = idToken.getPayload();
        String email = payload.getEmail();
        if (email == null || email.isBlank()) {
            throw new InvalidGoogleTokenException();
        }

        Employee employee = employees.findByEmailIgnoreCase(email)
            .orElseThrow(UnregisteredEmployeeException::new);
        String department = employee.getDepartment().getName();
        String role = "Outreach".equalsIgnoreCase(department) ? "ROLE_ADMIN" : "ROLE_USER";
        Object verifiedName = payload.get("name");
        String fullName = verifiedName instanceof String name && !name.isBlank()
            ? name
            : employee.getFirstName() + " " + employee.getLastName();
        Object verifiedPicture = payload.get("picture");
        String picture = verifiedPicture instanceof String value ? value : null;
        String normalizedEmail = email.toLowerCase(Locale.ROOT);
        String jwt = jwtService.createToken(normalizedEmail, role, department, fullName, picture);
        return new AuthResponse(jwt, normalizedEmail, fullName, department, role);
    }
}
