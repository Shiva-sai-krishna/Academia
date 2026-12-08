package com.academia.erp.service;

import com.academia.erp.dto.OrganisationHRRequest;
import com.academia.erp.dto.OrganisationRequest;
import com.academia.erp.dto.OrganisationResponse;
import com.academia.erp.entity.Organisation;
import com.academia.erp.entity.OrganisationHR;
import com.academia.erp.exception.ResourceNotFoundException;
import com.academia.erp.repository.OrganisationRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrganisationService {
    private final OrganisationRepository repository;

    public OrganisationService(OrganisationRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<OrganisationResponse> findAll(String search) {
        String normalized = search == null || search.isBlank() ? null : search.trim();
        return repository.searchWithHrContacts(normalized).stream().map(OrganisationResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public OrganisationResponse findById(Integer id) {
        return OrganisationResponse.from(requireOrganisation(id));
    }

    @Transactional
    public OrganisationResponse create(OrganisationRequest request) {
        Organisation organisation = new Organisation(request.name().trim(), request.address().trim());
        replaceContacts(organisation, request.hrContacts());
        return OrganisationResponse.from(repository.save(organisation));
    }

    @Transactional
    public OrganisationResponse update(Integer id, OrganisationRequest request) {
        Organisation organisation = requireOrganisation(id);
        organisation.setName(request.name().trim());
        organisation.setAddress(request.address().trim());
        organisation.clearHrContacts();
        replaceContacts(organisation, request.hrContacts());
        return OrganisationResponse.from(organisation);
    }

    @Transactional
    public void delete(Integer id) {
        repository.delete(requireOrganisation(id));
    }

    private Organisation requireOrganisation(Integer id) {
        return repository.findWithHrContactsById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Organisation with ID " + id + " was not found."));
    }

    private void replaceContacts(Organisation organisation, List<OrganisationHRRequest> contacts) {
        contacts.forEach(contact -> organisation.addHrContact(new OrganisationHR(
            contact.firstName().trim(), contact.lastName().trim(), contact.email().trim(), contact.contactNumber().trim()
        )));
    }
}
