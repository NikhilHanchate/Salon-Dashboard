import { Router } from "express";
import { db, bookingsTable, salonsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";

const router = Router();

router.get("/bookings", async (req, res) => {
  const userId = (req.session as any)?.userId;
  const userRole = (req.session as any)?.userRole;

  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const { status, salonId } = req.query as { status?: string; salonId?: string };

  try {
    let query = db
      .select({
        id: bookingsTable.id,
        customerName: bookingsTable.customerName,
        customerPhone: bookingsTable.customerPhone,
        customerEmail: bookingsTable.customerEmail,
        serviceName: bookingsTable.serviceName,
        salonName: salonsTable.name,
        salonId: bookingsTable.salonId,
        serviceId: bookingsTable.serviceId,
        date: bookingsTable.date,
        time: bookingsTable.time,
        duration: bookingsTable.duration,
        price: bookingsTable.price,
        status: bookingsTable.status,
        notes: bookingsTable.notes,
        createdAt: bookingsTable.createdAt,
      })
      .from(bookingsTable)
      .leftJoin(salonsTable, eq(bookingsTable.salonId, salonsTable.id))
      .orderBy(desc(bookingsTable.createdAt));

    const conditions = [];

    if (userRole !== "admin") {
      conditions.push(eq(salonsTable.ownerId, userId));
    }

    if (status) {
      conditions.push(eq(bookingsTable.status, status as "pending" | "confirmed" | "completed" | "cancelled"));
    }

    if (salonId) {
      conditions.push(eq(bookingsTable.salonId, parseInt(salonId)));
    }

    const bookings = conditions.length > 0
      ? await query.where(and(...conditions))
      : await query;

    res.json(bookings.map(b => ({ ...b, salonName: b.salonName ?? "" })));
  } catch (err) {
    req.log.error({ err }, "List bookings error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/bookings", async (req, res) => {
  const {
    customerName, customerPhone, customerEmail, serviceName,
    salonId, serviceId, date, time, duration, price, notes
  } = req.body as {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    serviceName: string;
    salonId: number;
    serviceId?: number;
    date: string;
    time: string;
    duration?: number;
    price: number;
    notes?: string;
  };

  if (!customerName || !customerPhone || !serviceName || !salonId || !date || !time || price === undefined) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  try {
    const [booking] = await db
      .insert(bookingsTable)
      .values({
        customerName,
        customerPhone,
        customerEmail,
        serviceName,
        salonId,
        serviceId,
        date,
        time,
        duration,
        price,
        notes,
        status: "pending",
      })
      .returning();

    const [salon] = await db.select({ name: salonsTable.name }).from(salonsTable).where(eq(salonsTable.id, salonId));

    res.status(201).json({ ...booking, salonName: salon?.name ?? "" });
  } catch (err) {
    req.log.error({ err }, "Create booking error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/bookings/:id", async (req, res) => {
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
    const [booking] = await db
      .select({
        id: bookingsTable.id,
        customerName: bookingsTable.customerName,
        customerPhone: bookingsTable.customerPhone,
        customerEmail: bookingsTable.customerEmail,
        serviceName: bookingsTable.serviceName,
        salonName: salonsTable.name,
        salonId: bookingsTable.salonId,
        serviceId: bookingsTable.serviceId,
        date: bookingsTable.date,
        time: bookingsTable.time,
        duration: bookingsTable.duration,
        price: bookingsTable.price,
        status: bookingsTable.status,
        notes: bookingsTable.notes,
        createdAt: bookingsTable.createdAt,
      })
      .from(bookingsTable)
      .leftJoin(salonsTable, eq(bookingsTable.salonId, salonsTable.id))
      .where(eq(bookingsTable.id, id));

    if (!booking) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    res.json({ ...booking, salonName: booking.salonName ?? "" });
  } catch (err) {
    req.log.error({ err }, "Get booking error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/bookings/:id/status", async (req, res) => {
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

  const { status } = req.body as { status: "pending" | "confirmed" | "completed" | "cancelled" };
  if (!status) {
    res.status(400).json({ error: "Status is required" });
    return;
  }

  try {
    const [updated] = await db
      .update(bookingsTable)
      .set({ status })
      .where(eq(bookingsTable.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    const [salon] = await db.select({ name: salonsTable.name }).from(salonsTable).where(eq(salonsTable.id, updated.salonId));

    res.json({ ...updated, salonName: salon?.name ?? "" });
  } catch (err) {
    req.log.error({ err }, "Update booking status error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
