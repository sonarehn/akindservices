import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').notNull().default('customer'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const catalogItems = pgTable('catalog_items', {
  id: serial('id').primaryKey(),
  sku: text('sku').notNull().unique(),
  brand: text('brand').notNull(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  specRating: text('spec_rating').notNull(),
  unitPriceInr: integer('unit_price_inr').notNull(),
  stockQty: integer('stock_qty').notNull(),
  stockStatus: text('stock_status').notNull().default('in_stock'),
  description: text('description').notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const quoteRequests = pgTable('quote_requests', {
  id: serial('id').primaryKey(),
  referenceCode: text('reference_code').notNull().unique(),
  userId: integer('user_id').references(() => users.id),
  brand: text('brand').notNull(),
  companyName: text('company_name').notNull(),
  contactPhone: text('contact_phone').notNull(),
  contactEmail: text('contact_email'),
  notes: text('notes'),
  itemsJson: text('items_json'),
  estimatedTotalInr: integer('estimated_total_inr').notNull().default(0),
  status: text('status').notNull().default('new'),
  assignedTo: text('assigned_to').notNull().default('Office Desk'),
  internalNotes: text('internal_notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const serviceInspections = pgTable('service_inspections', {
  id: serial('id').primaryKey(),
  referenceCode: text('reference_code').notNull().unique(),
  userId: integer('user_id').references(() => users.id),
  serviceType: text('service_type').notNull(),
  companyName: text('company_name').notNull(),
  contactPhone: text('contact_phone').notNull(),
  contactEmail: text('contact_email'),
  siteLocation: text('site_location').notNull(),
  preferredDate: text('preferred_date'),
  scopeDetails: text('scope_details').notNull(),
  status: text('status').notNull().default('pending'),
  assignedEngineer: text('assigned_engineer').notNull().default('Ambarish'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  quotes: many(quoteRequests),
  inspections: many(serviceInspections),
}));

export const quoteRequestsRelations = relations(quoteRequests, ({ one }) => ({
  user: one(users, {
    fields: [quoteRequests.userId],
    references: [users.id],
  }),
}));

export const serviceInspectionsRelations = relations(serviceInspections, ({ one }) => ({
  user: one(users, {
    fields: [serviceInspections.userId],
    references: [users.id],
  }),
}));
