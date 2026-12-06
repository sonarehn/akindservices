package com.akindustrial.repository;

import com.akindustrial.model.QuoteRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface QuoteRequestRepository extends JpaRepository<QuoteRequest, Long> {
    List<QuoteRequest> findAllByOrderByCreatedAtDesc();
    Optional<QuoteRequest> findByReferenceCodeIgnoreCase(String referenceCode);
}
