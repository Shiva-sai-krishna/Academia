package com.academia.erp.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "Organisations")
public class Organisation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true, length = 150)
    private String name;

    @Column(nullable = false, length = 255)
    private String address;

    @OneToMany(mappedBy = "organisation", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<OrganisationHR> hrContacts = new ArrayList<>();

    protected Organisation() {
    }

    public Organisation(String name, String address) {
        this.name = name;
        this.address = address;
    }

    public void addHrContact(OrganisationHR contact) {
        hrContacts.add(contact);
        contact.setOrganisation(this);
    }

    public void clearHrContacts() {
        hrContacts.clear();
    }

    public Integer getId() { return id; }
    public String getName() { return name; }
    public String getAddress() { return address; }
    public List<OrganisationHR> getHrContacts() { return hrContacts; }
    public void setName(String name) { this.name = name; }
    public void setAddress(String address) { this.address = address; }
}
