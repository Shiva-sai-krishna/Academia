package com.academia.erp.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record OrganisationRequest(
    @NotBlank(message = "Organisation name is required") String name,
    @NotBlank(message = "Address is required") String address,
    @NotEmpty(message = "At least one HR contact is required")
    List<@Valid OrganisationHRRequest> hrContacts
) {
}
