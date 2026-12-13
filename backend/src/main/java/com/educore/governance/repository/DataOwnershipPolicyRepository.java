package com.educore.governance.repository;

import com.educore.governance.domain.DataOwnershipPolicy;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DataOwnershipPolicyRepository extends JpaRepository<DataOwnershipPolicy, UUID> {
    List<DataOwnershipPolicy> findAllByOrderByResourceTypeAscActionAsc();
}
