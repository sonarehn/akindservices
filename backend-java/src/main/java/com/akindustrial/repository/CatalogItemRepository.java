package com.akindustrial.repository;

import com.akindustrial.model.CatalogItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CatalogItemRepository extends JpaRepository<CatalogItem, Long> {
    List<CatalogItem> findAllByOrderByBrandAscNameAsc();
}
