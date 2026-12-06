import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  createCatalogItem,
  createQuoteRequest,
  createServiceInspection,
  deleteCatalogItem,
  deleteQuoteRequest,
  deleteServiceInspection,
  getOrCreateUser,
  listCatalogItems,
  listQuoteRequests,
  listServiceInspections,
  listUserInquiries,
  trackInquiryByReference,
  updateCatalogItem,
  updateQuoteRequest,
  updateServiceInspection,
} from './src/db/queries.ts';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_QUOTE_STATUSES = new Set(['new', 'quoted', 'dispatched', 'completed']);
const ALLOWED_INSPECTION_STATUSES = new Set(['pending', 'scheduled', 'in_progress', 'completed']);
const ALLOWED_STOCK_STATUSES = new Set(['in_stock', 'low_stock', 'on_order']);
const ALLOWED_CATEGORIES = new Set(['switchgear', 'cables', 'lighting', 'automation', 'safety']);

function generateRefCode(prefix: 'AKQ' | 'AKI'): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${year}-${suffix}`;
}

function normalizeDigits(value: string): string {
  return value.replace(/\D/g, '');
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  // Public: Live OEM Catalog SKUs
  app.get('/api/catalog', async (_req, res) => {
    try {
      const items = await listCatalogItems();
      return res.json({ items });
    } catch (error) {
      console.error('GET /api/catalog failed:', error);
      return res.status(500).json({ error: 'Unable to load product catalog right now.' });
    }
  });

  // Public (optional auth): Submit Quote or BOM Cart Inquiry
  app.post('/api/quotes', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const { brand, companyName, contactPhone, contactEmail, notes, itemsJson, estimatedTotalInr } =
        req.body || {};

      if (typeof brand !== 'string' || !brand.trim()) {
        return res.status(400).json({ error: 'Brand or category is required.' });
      }
      if (typeof companyName !== 'string' || !companyName.trim()) {
        return res.status(400).json({ error: 'Company or contact name is required.' });
      }
      if (typeof contactPhone !== 'string' || normalizeDigits(contactPhone).length < 10) {
        return res.status(400).json({ error: 'A valid 10-digit phone number is required.' });
      }

      let userId: number | null = null;
      if (req.user?.uid && req.user?.email) {
        const syncedUser = await getOrCreateUser(req.user.uid, req.user.email, req.user.name);
        userId = syncedUser.id;
      }

      const quote = await createQuoteRequest({
        referenceCode: generateRefCode('AKQ'),
        userId,
        brand: brand.trim().slice(0, 140),
        companyName: companyName.trim().slice(0, 140),
        contactPhone: contactPhone.trim().slice(0, 40),
        contactEmail: typeof contactEmail === 'string' && contactEmail.trim() ? contactEmail.trim().slice(0, 140) : null,
        notes: typeof notes === 'string' && notes.trim() ? notes.trim().slice(0, 2000) : null,
        itemsJson: typeof itemsJson === 'string' ? itemsJson : null,
        estimatedTotalInr: Number.isFinite(Number(estimatedTotalInr)) ? Math.max(0, Math.round(Number(estimatedTotalInr))) : 0,
      });

      return res.status(201).json({ quote });
    } catch (error) {
      console.error('POST /api/quotes failed:', error);
      return res.status(500).json({ error: 'Failed to submit quote inquiry.' });
    }
  });

  // Public (optional auth): Schedule Site Inspection / Engineering Contact
  app.post('/api/inspections', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const {
        serviceType,
        companyName,
        contactPhone,
        contactEmail,
        siteLocation,
        preferredDate,
        scopeDetails,
      } = req.body || {};

      if (typeof serviceType !== 'string' || !serviceType.trim()) {
        return res.status(400).json({ error: 'Service type is required.' });
      }
      if (typeof companyName !== 'string' || !companyName.trim()) {
        return res.status(400).json({ error: 'Company or contact name is required.' });
      }
      if (typeof contactPhone !== 'string' || normalizeDigits(contactPhone).length < 10) {
        return res.status(400).json({ error: 'A valid 10-digit phone number is required.' });
      }
      if (typeof siteLocation !== 'string' || !siteLocation.trim()) {
        return res.status(400).json({ error: 'Site location is required.' });
      }
      if (typeof scopeDetails !== 'string' || !scopeDetails.trim()) {
        return res.status(400).json({ error: 'Project scope details are required.' });
      }

      let userId: number | null = null;
      if (req.user?.uid && req.user?.email) {
        const syncedUser = await getOrCreateUser(req.user.uid, req.user.email, req.user.name);
        userId = syncedUser.id;
      }

      const inspection = await createServiceInspection({
        referenceCode: generateRefCode('AKI'),
        userId,
        serviceType: serviceType.trim().slice(0, 140),
        companyName: companyName.trim().slice(0, 140),
        contactPhone: contactPhone.trim().slice(0, 40),
        contactEmail: typeof contactEmail === 'string' && contactEmail.trim() ? contactEmail.trim().slice(0, 140) : null,
        siteLocation: siteLocation.trim().slice(0, 240),
        preferredDate: typeof preferredDate === 'string' && preferredDate.trim() ? preferredDate.trim().slice(0, 40) : null,
        scopeDetails: scopeDetails.trim().slice(0, 2000),
      });

      return res.status(201).json({ inspection });
    } catch (error) {
      console.error('POST /api/inspections failed:', error);
      return res.status(500).json({ error: 'Failed to schedule site inspection.' });
    }
  });

  // Public: Customer Reference Tracker (verified by phone last 4 digits)
  app.get('/api/track', async (req, res) => {
    try {
      const ref = typeof req.query.ref === 'string' ? req.query.ref.trim() : '';
      const phone = typeof req.query.phone === 'string' ? normalizeDigits(req.query.phone) : '';

      if (!ref) {
        return res.status(400).json({ error: 'Please provide a reference code (e.g. AKQ-2026-1041).' });
      }
      if (phone.length < 4) {
        return res.status(400).json({ error: 'Please enter at least the last 4 digits of your phone number.' });
      }

      const record = await trackInquiryByReference(ref);
      if (!record) {
        return res.status(404).json({ error: `No quote or inspection found for ${ref.toUpperCase()}.` });
      }

      const storedDigits = normalizeDigits(record.contactPhone);
      const last4Query = phone.slice(-4);
      if (!storedDigits.endsWith(last4Query)) {
        return res.status(403).json({ error: 'Phone verification did not match this reference code.' });
      }

      return res.json({
        inquiry: {
          type: record.type,
          referenceCode: record.referenceCode,
          title: record.title,
          companyName: record.companyName,
          status: record.status,
          assignedTo: record.assignedTo,
          estimatedTotalInr: 'estimatedTotalInr' in record ? record.estimatedTotalInr : undefined,
          siteLocation: 'siteLocation' in record ? record.siteLocation : undefined,
          preferredDate: 'preferredDate' in record ? record.preferredDate : undefined,
          notes: record.notes,
          internalNotes: 'internalNotes' in record ? record.internalNotes : undefined,
          itemsJson: 'itemsJson' in record ? record.itemsJson : undefined,
          createdAt: record.createdAt,
          updatedAt: record.updatedAt,
        },
      });
    } catch (error) {
      console.error('GET /api/track failed:', error);
      return res.status(500).json({ error: 'Unable to track inquiry right now.' });
    }
  });

  // Protected: Sync and return current authenticated user
  app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user?.uid || !req.user?.email) {
        return res.status(401).json({ error: 'Unauthorized: Incomplete user token' });
      }
      const user = await getOrCreateUser(req.user.uid, req.user.email, req.user.name);
      return res.json({ user });
    } catch (error) {
      console.error('GET /api/auth/me failed:', error);
      return res.status(500).json({ error: 'Failed to authenticate user profile.' });
    }
  });

  // Protected: Signed-in customer's own submitted inquiries
  app.get('/api/my-inquiries', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!req.user?.uid || !req.user?.email) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      const user = await getOrCreateUser(req.user.uid, req.user.email, req.user.name);
      const data = await listUserInquiries(user.id);
      return res.json(data);
    } catch (error) {
      console.error('GET /api/my-inquiries failed:', error);
      return res.status(500).json({ error: 'Failed to load your inquiries.' });
    }
  });

  // Protected: Operations Dashboard Overview
  app.get('/api/dashboard/overview', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (req.user?.uid && req.user?.email) {
        await getOrCreateUser(req.user.uid, req.user.email, req.user.name);
      }
      const [quotes, inspections, catalog] = await Promise.all([
        listQuoteRequests(),
        listServiceInspections(),
        listCatalogItems(),
      ]);

      const pendingQuotes = quotes.filter((q) => q.status === 'new' || q.status === 'quoted').length;
      const activeInspections = inspections.filter((s) => s.status !== 'completed').length;
      const lowStockCount = catalog.filter(
        (c) => c.stockStatus === 'low_stock' || c.stockQty <= 15
      ).length;
      const totalPipelineInr = quotes.reduce((sum, q) => sum + (q.estimatedTotalInr || 0), 0);

      return res.json({
        stats: {
          totalQuotes: quotes.length,
          pendingQuotes,
          totalInspections: inspections.length,
          activeInspections,
          totalSkus: catalog.length,
          lowStockCount,
          totalPipelineInr,
        },
        quotes,
        inspections,
        catalog,
      });
    } catch (error) {
      console.error('GET /api/dashboard/overview failed:', error);
      return res.status(500).json({ error: 'Failed to load operations dashboard data.' });
    }
  });

  // Protected: Update Quote Request
  app.patch('/api/dashboard/quotes/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid quote ID.' });
      }
      const { status, assignedTo, estimatedTotalInr, internalNotes } = req.body || {};
      const updates: Record<string, unknown> = {};

      if (typeof status === 'string') {
        if (!ALLOWED_QUOTE_STATUSES.has(status)) {
          return res.status(400).json({ error: 'Invalid quote status value.' });
        }
        updates.status = status;
      }
      if (typeof assignedTo === 'string' && assignedTo.trim()) {
        updates.assignedTo = assignedTo.trim().slice(0, 80);
      }
      if (estimatedTotalInr !== undefined) {
        const val = Number(estimatedTotalInr);
        if (!Number.isFinite(val) || val < 0) {
          return res.status(400).json({ error: 'Estimated total must be a non-negative number.' });
        }
        updates.estimatedTotalInr = Math.round(val);
      }
      if (typeof internalNotes === 'string') {
        updates.internalNotes = internalNotes.trim().slice(0, 1000);
      }

      const updated = await updateQuoteRequest(id, updates);
      if (!updated) {
        return res.status(404).json({ error: 'Quote request not found.' });
      }
      return res.json({ quote: updated });
    } catch (error) {
      console.error('PATCH /api/dashboard/quotes/:id failed:', error);
      return res.status(500).json({ error: 'Failed to update quote request.' });
    }
  });

  // Protected: Delete Quote Request
  app.delete('/api/dashboard/quotes/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid quote ID.' });
      }
      const deleted = await deleteQuoteRequest(id);
      if (!deleted) {
        return res.status(404).json({ error: 'Quote request not found.' });
      }
      return res.json({ deletedId: id });
    } catch (error) {
      console.error('DELETE /api/dashboard/quotes/:id failed:', error);
      return res.status(500).json({ error: 'Failed to delete quote request.' });
    }
  });

  // Protected: Update Site Inspection
  app.patch('/api/dashboard/inspections/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid inspection ID.' });
      }
      const { status, assignedEngineer, preferredDate } = req.body || {};
      const updates: Record<string, unknown> = {};

      if (typeof status === 'string') {
        if (!ALLOWED_INSPECTION_STATUSES.has(status)) {
          return res.status(400).json({ error: 'Invalid inspection status value.' });
        }
        updates.status = status;
      }
      if (typeof assignedEngineer === 'string' && assignedEngineer.trim()) {
        updates.assignedEngineer = assignedEngineer.trim().slice(0, 80);
      }
      if (typeof preferredDate === 'string') {
        updates.preferredDate = preferredDate.trim().slice(0, 40);
      }

      const updated = await updateServiceInspection(id, updates);
      if (!updated) {
        return res.status(404).json({ error: 'Site inspection not found.' });
      }
      return res.json({ inspection: updated });
    } catch (error) {
      console.error('PATCH /api/dashboard/inspections/:id failed:', error);
      return res.status(500).json({ error: 'Failed to update site inspection.' });
    }
  });

  // Protected: Delete Site Inspection
  app.delete('/api/dashboard/inspections/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid inspection ID.' });
      }
      const deleted = await deleteServiceInspection(id);
      if (!deleted) {
        return res.status(404).json({ error: 'Site inspection not found.' });
      }
      return res.json({ deletedId: id });
    } catch (error) {
      console.error('DELETE /api/dashboard/inspections/:id failed:', error);
      return res.status(500).json({ error: 'Failed to delete site inspection.' });
    }
  });

  // Protected: Create Catalog SKU
  app.post('/api/dashboard/catalog', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { sku, brand, name, category, specRating, unitPriceInr, stockQty, stockStatus, description } =
        req.body || {};

      if (typeof sku !== 'string' || !sku.trim()) {
        return res.status(400).json({ error: 'SKU code is required.' });
      }
      if (typeof brand !== 'string' || !brand.trim() || typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ error: 'Brand and product name are required.' });
      }
      if (typeof category !== 'string' || !ALLOWED_CATEGORIES.has(category)) {
        return res.status(400).json({ error: 'Invalid product category.' });
      }
      const price = Number(unitPriceInr);
      const qty = Number(stockQty);
      if (!Number.isFinite(price) || price < 0 || !Number.isFinite(qty) || qty < 0) {
        return res.status(400).json({ error: 'Price and stock quantity must be non-negative numbers.' });
      }

      const resolvedStatus =
        typeof stockStatus === 'string' && ALLOWED_STOCK_STATUSES.has(stockStatus)
          ? stockStatus
          : qty === 0
            ? 'on_order'
            : qty <= 15
              ? 'low_stock'
              : 'in_stock';

      const item = await createCatalogItem({
        sku: sku.trim().toUpperCase().slice(0, 60),
        brand: brand.trim().slice(0, 100),
        name: name.trim().slice(0, 160),
        category,
        specRating: typeof specRating === 'string' && specRating.trim() ? specRating.trim().slice(0, 80) : 'Standard',
        unitPriceInr: Math.round(price),
        stockQty: Math.round(qty),
        stockStatus: resolvedStatus,
        description:
          typeof description === 'string' && description.trim()
            ? description.trim().slice(0, 500)
            : 'OEM genuine industrial component supplied from Kalmeshwar, Nagpur.',
      });

      return res.status(201).json({ item });
    } catch (error) {
      console.error('POST /api/dashboard/catalog failed:', error);
      return res.status(500).json({ error: 'Failed to create catalog SKU. Ensure SKU is unique.' });
    }
  });

  // Protected: Update Catalog SKU
  app.patch('/api/dashboard/catalog/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid catalog item ID.' });
      }
      const { unitPriceInr, stockQty, stockStatus, specRating, description } = req.body || {};
      const updates: Record<string, unknown> = {};

      if (unitPriceInr !== undefined) {
        const val = Number(unitPriceInr);
        if (!Number.isFinite(val) || val < 0) {
          return res.status(400).json({ error: 'Unit price must be non-negative.' });
        }
        updates.unitPriceInr = Math.round(val);
      }
      if (stockQty !== undefined) {
        const qty = Number(stockQty);
        if (!Number.isFinite(qty) || qty < 0) {
          return res.status(400).json({ error: 'Stock quantity must be non-negative.' });
        }
        updates.stockQty = Math.round(qty);
      }
      if (typeof stockStatus === 'string') {
        if (!ALLOWED_STOCK_STATUSES.has(stockStatus)) {
          return res.status(400).json({ error: 'Invalid stock status.' });
        }
        updates.stockStatus = stockStatus;
      }
      if (typeof specRating === 'string' && specRating.trim()) {
        updates.specRating = specRating.trim().slice(0, 80);
      }
      if (typeof description === 'string' && description.trim()) {
        updates.description = description.trim().slice(0, 500);
      }

      const updated = await updateCatalogItem(id, updates);
      if (!updated) {
        return res.status(404).json({ error: 'Catalog item not found.' });
      }
      return res.json({ item: updated });
    } catch (error) {
      console.error('PATCH /api/dashboard/catalog/:id failed:', error);
      return res.status(500).json({ error: 'Failed to update catalog item.' });
    }
  });

  // Protected: Delete Catalog SKU
  app.delete('/api/dashboard/catalog/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid catalog item ID.' });
      }
      const deleted = await deleteCatalogItem(id);
      if (!deleted) {
        return res.status(404).json({ error: 'Catalog item not found.' });
      }
      return res.json({ deletedId: id });
    } catch (error) {
      console.error('DELETE /api/dashboard/catalog/:id failed:', error);
      return res.status(500).json({ error: 'Failed to delete catalog item.' });
    }
  });

  // Vite middleware in dev / static files in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        return res.sendFile(indexPath);
      }
      return res.status(404).send('Build output not found.');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AK Industrial Services server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
