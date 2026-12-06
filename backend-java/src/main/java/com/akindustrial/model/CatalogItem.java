package com.akindustrial.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "catalog_items")
public class CatalogItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 60)
    private String sku;

    @Column(nullable = false, length = 100)
    private String brand;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(nullable = false, length = 40)
    private String category;

    @Column(name = "spec_rating", nullable = false, length = 80)
    private String specRating;

    @Column(name = "unit_price_inr", nullable = false)
    private Integer unitPriceInr = 0;

    @Column(name = "stock_qty", nullable = false)
    private Integer stockQty = 0;

    @Column(name = "stock_status", nullable = false, length = 30)
    private String stockStatus = "in_stock";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public Long getId() { return id; }
    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getSpecRating() { return specRating; }
    public void setSpecRating(String specRating) { this.specRating = specRating; }
    public Integer getUnitPriceInr() { return unitPriceInr; }
    public void setUnitPriceInr(Integer unitPriceInr) { this.unitPriceInr = unitPriceInr; }
    public Integer getStockQty() { return stockQty; }
    public void setStockQty(Integer stockQty) { this.stockQty = stockQty; }
    public String getStockStatus() { return stockStatus; }
    public void setStockStatus(String stockStatus) { this.stockStatus = stockStatus; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
