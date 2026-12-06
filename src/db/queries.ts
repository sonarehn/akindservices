import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { catalogItems, quoteRequests, serviceInspections, users } from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName || null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName || null,
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to sync user profile:', error);
    throw new Error('Failed to sync user profile.', { cause: error });
  }
}

export async function listCatalogItems() {
  try {
    return await db.select().from(catalogItems).orderBy(catalogItems.id);
  } catch (error) {
    console.error('Database query failed (listCatalogItems):', error);
    throw new Error('Failed to load product catalog.', { cause: error });
  }
}

export async function createCatalogItem(input: {
  sku: string;
  brand: string;
  name: string;
  category: string;
  specRating: string;
  unitPriceInr: number;
  stockQty: number;
  stockStatus: string;
  description: string;
}) {
  try {
    const result = await db.insert(catalogItems).values(input).returning();
    return result[0];
  } catch (error) {
    console.error('Database insert failed (createCatalogItem):', error);
    throw new Error('Failed to create catalog SKU.', { cause: error });
  }
}

export async function updateCatalogItem(
  id: number,
  updates: Partial<{
    unitPriceInr: number;
    stockQty: number;
    stockStatus: string;
    specRating: string;
    description: string;
  }>
) {
  try {
    const result = await db
      .update(catalogItems)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(catalogItems.id, id))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Database update failed (updateCatalogItem):', error);
    throw new Error('Failed to update catalog item.', { cause: error });
  }
}

export async function deleteCatalogItem(id: number) {
  try {
    const result = await db
      .delete(catalogItems)
      .where(eq(catalogItems.id, id))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Database delete failed (deleteCatalogItem):', error);
    throw new Error('Failed to delete catalog item.', { cause: error });
  }
}

export async function listQuoteRequests() {
  try {
    return await db.select().from(quoteRequests).orderBy(desc(quoteRequests.createdAt));
  } catch (error) {
    console.error('Database query failed (listQuoteRequests):', error);
    throw new Error('Failed to load quote requests.', { cause: error });
  }
}

export async function createQuoteRequest(input: {
  referenceCode: string;
  userId?: number | null;
  brand: string;
  companyName: string;
  contactPhone: string;
  contactEmail?: string | null;
  notes?: string | null;
  itemsJson?: string | null;
  estimatedTotalInr?: number;
}) {
  try {
    const result = await db
      .insert(quoteRequests)
      .values({
        referenceCode: input.referenceCode,
        userId: input.userId ?? null,
        brand: input.brand,
        companyName: input.companyName,
        contactPhone: input.contactPhone,
        contactEmail: input.contactEmail ?? null,
        notes: input.notes ?? null,
        itemsJson: input.itemsJson ?? null,
        estimatedTotalInr: input.estimatedTotalInr ?? 0,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database insert failed (createQuoteRequest):', error);
    throw new Error('Failed to submit quote request.', { cause: error });
  }
}

export async function updateQuoteRequest(
  id: number,
  updates: Partial<{
    status: string;
    assignedTo: string;
    estimatedTotalInr: number;
    internalNotes: string;
  }>
) {
  try {
    const result = await db
      .update(quoteRequests)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(quoteRequests.id, id))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Database update failed (updateQuoteRequest):', error);
    throw new Error('Failed to update quote request.', { cause: error });
  }
}

export async function deleteQuoteRequest(id: number) {
  try {
    const result = await db
      .delete(quoteRequests)
      .where(eq(quoteRequests.id, id))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Database delete failed (deleteQuoteRequest):', error);
    throw new Error('Failed to delete quote request.', { cause: error });
  }
}

export async function listServiceInspections() {
  try {
    return await db
      .select()
      .from(serviceInspections)
      .orderBy(desc(serviceInspections.createdAt));
  } catch (error) {
    console.error('Database query failed (listServiceInspections):', error);
    throw new Error('Failed to load site inspections.', { cause: error });
  }
}

export async function createServiceInspection(input: {
  referenceCode: string;
  userId?: number | null;
  serviceType: string;
  companyName: string;
  contactPhone: string;
  contactEmail?: string | null;
  siteLocation: string;
  preferredDate?: string | null;
  scopeDetails: string;
}) {
  try {
    const result = await db
      .insert(serviceInspections)
      .values({
        referenceCode: input.referenceCode,
        userId: input.userId ?? null,
        serviceType: input.serviceType,
        companyName: input.companyName,
        contactPhone: input.contactPhone,
        contactEmail: input.contactEmail ?? null,
        siteLocation: input.siteLocation,
        preferredDate: input.preferredDate ?? null,
        scopeDetails: input.scopeDetails,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database insert failed (createServiceInspection):', error);
    throw new Error('Failed to schedule site inspection.', { cause: error });
  }
}

export async function updateServiceInspection(
  id: number,
  updates: Partial<{
    status: string;
    assignedEngineer: string;
    preferredDate: string;
  }>
) {
  try {
    const result = await db
      .update(serviceInspections)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(serviceInspections.id, id))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Database update failed (updateServiceInspection):', error);
    throw new Error('Failed to update site inspection.', { cause: error });
  }
}

export async function deleteServiceInspection(id: number) {
  try {
    const result = await db
      .delete(serviceInspections)
      .where(eq(serviceInspections.id, id))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error('Database delete failed (deleteServiceInspection):', error);
    throw new Error('Failed to delete site inspection.', { cause: error });
  }
}

export async function trackInquiryByReference(referenceCode: string) {
  try {
    const ref = referenceCode.trim().toUpperCase();
    const quotes = await db
      .select()
      .from(quoteRequests)
      .where(eq(quoteRequests.referenceCode, ref));

    if (quotes.length > 0) {
      const q = quotes[0];
      return {
        type: 'quote' as const,
        referenceCode: q.referenceCode,
        title: q.brand,
        companyName: q.companyName,
        contactPhone: q.contactPhone,
        status: q.status,
        assignedTo: q.assignedTo,
        estimatedTotalInr: q.estimatedTotalInr,
        notes: q.notes,
        internalNotes: q.internalNotes,
        itemsJson: q.itemsJson,
        createdAt: q.createdAt,
        updatedAt: q.updatedAt,
      };
    }

    const inspections = await db
      .select()
      .from(serviceInspections)
      .where(eq(serviceInspections.referenceCode, ref));

    if (inspections.length > 0) {
      const s = inspections[0];
      return {
        type: 'inspection' as const,
        referenceCode: s.referenceCode,
        title: s.serviceType,
        companyName: s.companyName,
        contactPhone: s.contactPhone,
        status: s.status,
        assignedTo: s.assignedEngineer,
        siteLocation: s.siteLocation,
        preferredDate: s.preferredDate,
        notes: s.scopeDetails,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
      };
    }

    return null;
  } catch (error) {
    console.error('Database query failed (trackInquiryByReference):', error);
    throw new Error('Failed to look up inquiry reference.', { cause: error });
  }
}

export async function listUserInquiries(userId: number) {
  try {
    const [quotes, inspections] = await Promise.all([
      db
        .select()
        .from(quoteRequests)
        .where(eq(quoteRequests.userId, userId))
        .orderBy(desc(quoteRequests.createdAt)),
      db
        .select()
        .from(serviceInspections)
        .where(eq(serviceInspections.userId, userId))
        .orderBy(desc(serviceInspections.createdAt)),
    ]);
    return { quotes, inspections };
  } catch (error) {
    console.error('Database query failed (listUserInquiries):', error);
    throw new Error('Failed to load your inquiries.', { cause: error });
  }
}
