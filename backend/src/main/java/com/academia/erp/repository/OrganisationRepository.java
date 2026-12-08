package com.academia.erp.repository;

import com.academia.erp.entity.Organisation;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrganisationRepository extends JpaRepository<Organisation, Integer> {
    @Query("""
        select distinct o from Organisation o
        left join fetch o.hrContacts hr
        where (:search is null
            or lower(o.name) like lower(concat('%', :search, '%'))
            or lower(o.address) like lower(concat('%', :search, '%'))
            or lower(hr.firstName) like lower(concat('%', :search, '%'))
            or lower(hr.lastName) like lower(concat('%', :search, '%'))
            or lower(hr.email) like lower(concat('%', :search, '%')))
        order by o.name
        """)
    List<Organisation> searchWithHrContacts(@Param("search") String search);

    @Query("select distinct o from Organisation o left join fetch o.hrContacts where o.id = :id")
    Optional<Organisation> findWithHrContactsById(@Param("id") Integer id);
}
