package com.academia.erp.repository;

import com.academia.erp.entity.Employee;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmployeeRepository extends JpaRepository<Employee, Integer> {
    @EntityGraph(attributePaths = "department")
    Optional<Employee> findByEmailIgnoreCase(String email);
}
