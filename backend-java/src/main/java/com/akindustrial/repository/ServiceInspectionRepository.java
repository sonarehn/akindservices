package com.akindustrial.repository;

import com.akindustrial.model.ServiceInspection;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ServiceInspectionRepository extends JpaRepository<ServiceInspection, Long> {
    List<ServiceInspection> findAllByOrderByCreatedAtDesc();
    Optional<ServiceInspection> findByReferenceCodeIgnoreCase(String referenceCode);
}
