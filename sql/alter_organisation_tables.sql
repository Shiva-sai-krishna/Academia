ALTER TABLE Departments
    ADD CONSTRAINT uq_departments_name UNIQUE (name);

ALTER TABLE Employees
    ADD CONSTRAINT uq_employees_email UNIQUE (email),
    ADD CONSTRAINT fk_employees_department
        FOREIGN KEY (department) REFERENCES Departments (department_id)
        ON DELETE RESTRICT;

ALTER TABLE Organisations
    ADD CONSTRAINT uq_organisations_name UNIQUE (name);

ALTER TABLE Organisation_HR
    ADD CONSTRAINT fk_organisation_hr_organisation
        FOREIGN KEY (organisation_id) REFERENCES Organisations (id)
        ON DELETE CASCADE;
