import { Router } from "express";
import { db, salonsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/salons", async (req, res) => {
  const userId = (req.session as any)?.userId;
  const userRole = (req.session as any)?.userRole;

  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  try {
    let salons;
    if (userRole === "admin") {
      salons = await db
        .select({
          id: salonsTable.id,
          name: salonsTable.name,
          address: salonsTable.address,
          phone: salonsTable.phone,
          description: salonsTable.description,
          rating: salonsTable.rating,
          reviewCount: salonsTable.reviewCount,
          isActive: salonsTable.isActive,
          ownerId: salonsTable.ownerId,
          ownerName: usersTable.name,
          createdAt: salonsTable.createdAt,
        })
        .from(salonsTable)
        .leftJoin(usersTable, eq(salonsTable.ownerId, usersTable.id));
    } else {
      salons = await db
        .select({
          id: salonsTable.id,
          name: salonsTable.name,
          address: salonsTable.address,
          phone: salonsTable.phone,
          description: salonsTable.description,
          rating: salonsTable.rating,
          reviewCount: salonsTable.reviewCount,
          isActive: salonsTable.isActive,
          ownerId: salonsTable.ownerId,
          ownerName: usersTable.name,
          createdAt: salonsTable.createdAt,
        })
        .from(salonsTable)
        .leftJoin(usersTable, eq(salonsTable.ownerId, usersTable.id))
        .where(eq(salonsTable.ownerId, userId));
    }

    res.json(salons);
  } catch (err) {
    req.log.error({ err }, "List salons error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/salons", async (req, res) => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const { name, address, phone, description } = req.body as {
    name: string;
    address: string;
    phone?: string;
    description?: string;
  };

  if (!name || !address) {
    res.status(400).json({ error: "Name and address are required" });
    return;
  }

  try {
    const [salon] = await db
      .insert(salonsTable)
      .values({ name, address, phone, description, ownerId: userId })
      .returning();

    res.status(201).json({ ...salon, ownerName: null });
  } catch (err) {
    req.log.error({ err }, "Create salon error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/salons/:id", async (req, res) => {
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
    const [salon] = await db
      .select({
        id: salonsTable.id,
        name: salonsTable.name,
        address: salonsTable.address,
        phone: salonsTable.phone,
        description: salonsTable.description,
        rating: salonsTable.rating,
        reviewCount: salonsTable.reviewCount,
        isActive: salonsTable.isActive,
        ownerId: salonsTable.ownerId,
        ownerName: usersTable.name,
        createdAt: salonsTable.createdAt,
      })
      .from(salonsTable)
      .leftJoin(usersTable, eq(salonsTable.ownerId, usersTable.id))
      .where(eq(salonsTable.id, id));

    if (!salon) {
      res.status(404).json({ error: "Salon not found" });
      return;
    }

    res.json(salon);
  } catch (err) {
    req.log.error({ err }, "Get salon error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/salons/:id", async (req, res) => {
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

  const { name, address, phone, description, isActive } = req.body as {
    name?: string;
    address?: string;
    phone?: string;
    description?: string;
    isActive?: boolean;
  };

  try {
    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (address !== undefined) updates.address = address;
    if (phone !== undefined) updates.phone = phone;
    if (description !== undefined) updates.description = description;
    if (isActive !== undefined) updates.isActive = isActive;

    const [updated] = await db
      .update(salonsTable)
      .set(updates)
      .where(eq(salonsTable.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Salon not found" });
      return;
    }

    res.json({ ...updated, ownerName: null });
  } catch (err) {
    req.log.error({ err }, "Update salon error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
