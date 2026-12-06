package com.akindustrial.controller;

import com.akindustrial.model.CatalogItem;
import com.akindustrial.model.QuoteRequest;
import com.akindustrial.model.ServiceInspection;
import com.akindustrial.repository.CatalogItemRepository;
import com.akindustrial.repository.QuoteRequestRepository;
import com.akindustrial.repository.ServiceInspectionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.Year;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

@RestController
@RequestMapping("/api")
public class ProcurementApiController {

    private final CatalogItemRepository catalogRepo;
    private final QuoteRequestRepository quoteRepo;
    private final ServiceInspectionRepository inspectionRepo;

    public ProcurementApiController(
            CatalogItemRepository catalogRepo,
            QuoteRequestRepository quoteRepo,
            ServiceInspectionRepository inspectionRepo
    ) {
        this.catalogRepo = catalogRepo;
        this.quoteRepo = quoteRepo;
        this.inspectionRepo = inspectionRepo;
    }

    private String generateRef(String prefix) {
        int year = Year.now().getValue();
        int num = ThreadLocalRandom.current().nextInt(1000, 10000);
        return prefix + "-" + year + "-" + num;
    }

    @GetMapping("/catalog")
    public Map<String, Object> listCatalog() {
        return Map.of("items", catalogRepo.findAllByOrderByBrandAscNameAsc());
    }

    @PostMapping("/quotes")
    public ResponseEntity<Map<String, Object>> createQuote(@RequestBody QuoteRequest payload) {
        if (payload.getBrand() == null || payload.getBrand().isBlank()
                || payload.getCompanyName() == null || payload.getCompanyName().isBlank()
                || payload.getContactPhone() == null || payload.getContactPhone().replaceAll("\\D", "").length() < 10) {
            return ResponseEntity.badRequest().body(Map.of("error", "Valid brand, company name, and 10-digit phone are required."));
        }
        payload.setReferenceCode(generateRef("AKQ"));
        payload.setStatus("new");
        payload.setAssignedTo("Office Desk");
        payload.setUpdatedAt(Instant.now());
        QuoteRequest saved = quoteRepo.save(payload);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("quote", saved));
    }

    @PostMapping("/inspections")
    public ResponseEntity<Map<String, Object>> createInspection(@RequestBody ServiceInspection payload) {
        if (payload.getServiceType() == null || payload.getServiceType().isBlank()
                || payload.getCompanyName() == null || payload.getCompanyName().isBlank()
                || payload.getSiteLocation() == null || payload.getSiteLocation().isBlank()
                || payload.getContactPhone() == null || payload.getContactPhone().replaceAll("\\D", "").length() < 10) {
            return ResponseEntity.badRequest().body(Map.of("error", "Valid service type, company, site location, and phone are required."));
        }
        payload.setReferenceCode(generateRef("AKI"));
        payload.setStatus("pending");
        payload.setAssignedEngineer("Field Team");
        payload.setUpdatedAt(Instant.now());
        ServiceInspection saved = inspectionRepo.save(payload);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("inspection", saved));
    }

    @GetMapping("/track")
    public ResponseEntity<Map<String, Object>> trackInquiry(
            @RequestParam String ref,
            @RequestParam String phone
    ) {
        String digits = phone.replaceAll("\\D", "");
        if (digits.length() < 4) {
            return ResponseEntity.badRequest().body(Map.of("error", "At least 4 phone digits are required."));
        }
        String last4 = digits.substring(digits.length() - 4);

        Optional<QuoteRequest> quoteOpt = quoteRepo.findByReferenceCodeIgnoreCase(ref.trim());
        if (quoteOpt.isPresent()) {
            QuoteRequest q = quoteOpt.get();
            if (!q.getContactPhone().replaceAll("\\D", "").endsWith(last4)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Phone verification failed."));
            }
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("type", "quote");
            result.put("referenceCode", q.getReferenceCode());
            result.put("title", q.getBrand());
            result.put("companyName", q.getCompanyName());
            result.put("status", q.getStatus());
            result.put("assignedTo", q.getAssignedTo());
            result.put("estimatedTotalInr", q.getEstimatedTotalInr());
            result.put("notes", q.getNotes());
            result.put("internalNotes", q.getInternalNotes());
            result.put("itemsJson", q.getItemsJson());
            return ResponseEntity.ok(Map.of("inquiry", result));
        }

        Optional<ServiceInspection> inspOpt = inspectionRepo.findByReferenceCodeIgnoreCase(ref.trim());
        if (inspOpt.isPresent()) {
            ServiceInspection s = inspOpt.get();
            if (!s.getContactPhone().replaceAll("\\D", "").endsWith(last4)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Phone verification failed."));
            }
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("type", "inspection");
            result.put("referenceCode", s.getReferenceCode());
            result.put("title", s.getServiceType());
            result.put("companyName", s.getCompanyName());
            result.put("status", s.getStatus());
            result.put("assignedTo", s.getAssignedEngineer());
            result.put("siteLocation", s.getSiteLocation());
            result.put("preferredDate", s.getPreferredDate());
            result.put("notes", s.getScopeDetails());
            return ResponseEntity.ok(Map.of("inquiry", result));
        }

        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Reference code not found."));
    }

    @GetMapping("/dashboard/overview")
    public Map<String, Object> getDashboardOverview() {
        List<QuoteRequest> quotes = quoteRepo.findAllByOrderByCreatedAtDesc();
        List<ServiceInspection> inspections = inspectionRepo.findAllByOrderByCreatedAtDesc();
        List<CatalogItem> catalog = catalogRepo.findAllByOrderByBrandAscNameAsc();

        long pendingQuotes = quotes.stream().filter(q -> "new".equals(q.getStatus()) || "quoted".equals(q.getStatus())).count();
        long activeInspections = inspections.stream().filter(i -> !"completed".equals(i.getStatus())).count();
        long lowStockCount = catalog.stream().filter(c -> "low_stock".equals(c.getStockStatus()) || c.getStockQty() <= 15).count();
        int totalPipelineInr = quotes.stream().mapToInt(q -> q.getEstimatedTotalInr() != null ? q.getEstimatedTotalInr() : 0).sum();

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalQuotes", quotes.size());
        stats.put("pendingQuotes", pendingQuotes);
        stats.put("totalInspections", inspections.size());
        stats.put("activeInspections", activeInspections);
        stats.put("totalSkus", catalog.size());
        stats.put("lowStockCount", lowStockCount);
        stats.put("totalPipelineInr", totalPipelineInr);

        return Map.of("stats", stats, "quotes", quotes, "inspections", inspections, "catalog", catalog);
    }

    @PatchMapping("/dashboard/quotes/{id}")
    public ResponseEntity<Map<String, Object>> updateQuote(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return quoteRepo.findById(id).map(q -> {
            if (body.get("status") instanceof String s) q.setStatus(s);
            if (body.get("assignedTo") instanceof String a) q.setAssignedTo(a);
            if (body.get("estimatedTotalInr") instanceof Number n) q.setEstimatedTotalInr(n.intValue());
            if (body.get("internalNotes") instanceof String notes) q.setInternalNotes(notes);
            q.setUpdatedAt(Instant.now());
            return ResponseEntity.ok(Map.<String, Object>of("quote", quoteRepo.save(q)));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/dashboard/quotes/{id}")
    public ResponseEntity<Map<String, Object>> deleteQuote(@PathVariable Long id) {
        if (!quoteRepo.existsById(id)) return ResponseEntity.notFound().build();
        quoteRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("deletedId", id));
    }

    @PatchMapping("/dashboard/inspections/{id}")
    public ResponseEntity<Map<String, Object>> updateInspection(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return inspectionRepo.findById(id).map(s -> {
            if (body.get("status") instanceof String st) s.setStatus(st);
            if (body.get("assignedEngineer") instanceof String eng) s.setAssignedEngineer(eng);
            if (body.get("preferredDate") instanceof String dt) s.setPreferredDate(dt);
            s.setUpdatedAt(Instant.now());
            return ResponseEntity.ok(Map.<String, Object>of("inspection", inspectionRepo.save(s)));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/dashboard/inspections/{id}")
    public ResponseEntity<Map<String, Object>> deleteInspection(@PathVariable Long id) {
        if (!inspectionRepo.existsById(id)) return ResponseEntity.notFound().build();
        inspectionRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("deletedId", id));
    }

    @PostMapping("/dashboard/catalog")
    public ResponseEntity<Map<String, Object>> createCatalogItem(@RequestBody CatalogItem item) {
        item.setSku(item.getSku().trim().toUpperCase());
        item.setUpdatedAt(Instant.now());
        CatalogItem saved = catalogRepo.save(item);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("item", saved));
    }

    @PatchMapping("/dashboard/catalog/{id}")
    public ResponseEntity<Map<String, Object>> updateCatalogItem(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return catalogRepo.findById(id).map(c -> {
            if (body.get("unitPriceInr") instanceof Number p) c.setUnitPriceInr(p.intValue());
            if (body.get("stockQty") instanceof Number q) c.setStockQty(q.intValue());
            if (body.get("stockStatus") instanceof String st) c.setStockStatus(st);
            c.setUpdatedAt(Instant.now());
            return ResponseEntity.ok(Map.<String, Object>of("item", catalogRepo.save(c)));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/dashboard/catalog/{id}")
    public ResponseEntity<Map<String, Object>> deleteCatalogItem(@PathVariable Long id) {
        if (!catalogRepo.existsById(id)) return ResponseEntity.notFound().build();
        catalogRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("deletedId", id));
    }
}
