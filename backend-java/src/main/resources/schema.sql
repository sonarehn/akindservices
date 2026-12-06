CREATE TABLE IF NOT EXISTS catalog_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(60) NOT NULL UNIQUE,
    brand VARCHAR(100) NOT NULL,
    name VARCHAR(160) NOT NULL,
    category VARCHAR(40) NOT NULL,
    spec_rating VARCHAR(80) NOT NULL,
    unit_price_inr INT NOT NULL DEFAULT 0,
    stock_qty INT NOT NULL DEFAULT 0,
    stock_status VARCHAR(30) NOT NULL DEFAULT 'in_stock',
    description TEXT NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS quote_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reference_code VARCHAR(32) NOT NULL UNIQUE,
    brand VARCHAR(140) NOT NULL,
    company_name VARCHAR(140) NOT NULL,
    contact_phone VARCHAR(40) NOT NULL,
    contact_email VARCHAR(140),
    notes TEXT,
    items_json LONGTEXT,
    estimated_total_inr INT NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'new',
    assigned_to VARCHAR(80) NOT NULL DEFAULT 'Office Desk',
    internal_notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS service_inspections (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reference_code VARCHAR(32) NOT NULL UNIQUE,
    service_type VARCHAR(140) NOT NULL,
    company_name VARCHAR(140) NOT NULL,
    contact_phone VARCHAR(40) NOT NULL,
    contact_email VARCHAR(140),
    site_location VARCHAR(240) NOT NULL,
    preferred_date VARCHAR(40),
    scope_details TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'pending',
    assigned_engineer VARCHAR(80) NOT NULL DEFAULT 'Field Team',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
