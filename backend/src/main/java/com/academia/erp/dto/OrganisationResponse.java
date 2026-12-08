package com.academia.erp.dto;

import com.academia.erp.entity.Organisation;
import com.academia.erp.entity.OrganisationHR;
import java.util.List;

public record OrganisationResponse(Integer id, String name, String address, List<HrContact> hrContacts) {
    public record HrContact(Integer id, String firstName, String lastName, String email, String contactNumber) {
    }

    public static OrganisationResponse from(Organisation organisation) {
        List<HrContact> contacts = organisation.getHrContacts().stream()
            .map(OrganisationResponse::from)
            .toList();
        return new OrganisationResponse(organisation.getId(), organisation.getName(), organisation.getAddress(), contacts);
    }

    private static HrContact from(OrganisationHR contact) {
        return new HrContact(contact.getId(), contact.getFirstName(), contact.getLastName(),
            contact.getEmail(), contact.getContactNumber());
    }
}
