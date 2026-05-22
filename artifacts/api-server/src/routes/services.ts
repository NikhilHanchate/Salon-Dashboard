import { Router } from "express";
import { db, servicesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

router.get("/services", async (req, res) => {
  const { salonId } = req.query as { salonId?: string };

  try {
    let services;
    if (salonId) {
      services = await db.select().from(servicesTable).where(eq(servicesTable.salonId, parseInt(salonId)));
    } else {
      services = await db.select().from(servicesTable);
    }
    res.json(services);
  } catch (err) {
    req.log.error({ err }, "List services error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/services", async (req, res) => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const { name, description, price, duration, category, salonId } = req.body as {
    name: string;
    description?: string;
    price: number;
    duration: number;
    category: string;
    salonId: number;
  };

  if (!name || price === undefined || !duration || !category || !salonId) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  try {
    const [service] = await db
      .insert(servicesTable)
      .values({ name, description, price, duration, category, salonId, isActive: true })
      .returning();

    res.status(201).json(service);
  } catch (err) {
    req.log.error({ err }, "Create service error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/services/:id", async (req, res) => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const { name, description, price, duration, category, isActive } = req.body as {
    name?: string;
    description?: string;
    price?: number;
    duration?: number;
    category?: string;
    isActive?: boolean;
  };

  try {
    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (price !== undefined) updates.price = price;
    if (duration !== undefined) updates.duration = duration;
    if (category !== undefined) updates.category = category;
    if (isActive !== undefined) updates.isActive = isActive;

    const [updated] = await db
      .update(servicesTable)
      .set(updates)
      .where(eq(servicesTable.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Service not found" });
      return;
    }

    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Update service error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/services/:id", async (req, res) => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    await db.delete(servicesTable).where(eq(servicesTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Delete service error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
