import { Router } from "express";
import { db, bookingsTable, salonsTable, usersTable } from "@workspace/db";
import { eq, desc, inArray } from "drizzle-orm";

const router = Router();

const today = () => new Date().toISOString().split("T")[0];
const monthStart = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
};

router.get("/dashboard/salon-owner", async (req, res) => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  try {
    const ownerSalons = await db
      .select({ id: salonsTable.id })
      .from(salonsTable)
      .where(eq(salonsTable.ownerId, userId));

    const salonIds = ownerSalons.map(s => s.id);

    if (salonIds.length === 0) {
      res.json({
        totalBookings: 0,
        todayBookings: 0,
        pendingBookings: 0,
        confirmedBookings: 0,
        completedBookings: 0,
        cancelledBookings: 0,
        totalRevenue: 0,
        monthRevenue: 0,
        recentBookings: [],
      });
      return;
    }

    const allBookings = await db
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
      .where(inArray(bookingsTable.salonId, salonIds))
      .orderBy(desc(bookingsTable.createdAt));

    const todayStr = today();
    const monthStr = monthStart();

    const totalBookings = allBookings.length;
    const todayBookings = allBookings.filter(b => b.date === todayStr).length;
    const pendingBookings = allBookings.filter(b => b.status === "pending").length;
    const confirmedBookings = allBookings.filter(b => b.status === "confirmed").length;
    const completedBookings = allBookings.filter(b => b.status === "completed").length;
    const cancelledBookings = allBookings.filter(b => b.status === "cancelled").length;
    const totalRevenue = allBookings
      .filter(b => b.status !== "cancelled")
      .reduce((sum, b) => sum + b.price, 0);
    const monthRevenue = allBookings
      .filter(b => b.status !== "cancelled" && b.date >= monthStr)
      .reduce((sum, b) => sum + b.price, 0);

    res.json({
      totalBookings,
      todayBookings,
      pendingBookings,
      confirmedBookings,
      completedBookings,
      cancelledBookings,
      totalRevenue,
      monthRevenue,
      recentBookings: allBookings.slice(0, 10).map(b => ({ ...b, salonName: b.salonName ?? "" })),
    });
  } catch (err) {
    req.log.error({ err }, "Salon owner dashboard error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/admin", async (req, res) => {
  const userRole = (req.session as any)?.userRole;
  if (userRole !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  try {
    const [salonsData, ownersData, allBookings] = await Promise.all([
      db.select().from(salonsTable),
      db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.role, "salon_owner")),
      db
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
        .orderBy(desc(bookingsTable.createdAt)),
    ]);

    const todayStr = today();
    const monthStr = monthStart();

    const totalSalons = salonsData.length;
    const activeSalons = salonsData.filter(s => s.isActive).length;
    const totalOwners = ownersData.length;
    const totalBookings = allBookings.length;
    const todayBookings = allBookings.filter(b => b.date === todayStr).length;
    const totalRevenue = allBookings
      .filter(b => b.status !== "cancelled")
      .reduce((sum, b) => sum + b.price, 0);
    const monthRevenue = allBookings
      .filter(b => b.status !== "cancelled" && b.date >= monthStr)
      .reduce((sum, b) => sum + b.price, 0);

    const salonBookingCount: Record<number, number> = {};
    for (const b of allBookings) {
      salonBookingCount[b.salonId] = (salonBookingCount[b.salonId] || 0) + 1;
    }

    const topSalons = salonsData
      .map(s => ({
        ...s,
        ownerName: null as string | null,
        bookingCount: salonBookingCount[s.id] || 0,
      }))
      .sort((a, b) => b.bookingCount - a.bookingCount)
      .slice(0, 5);

    res.json({
      totalSalons,
      activeSalons,
      totalOwners,
      totalBookings,
      todayBookings,
      totalRevenue,
      monthRevenue,
      recentBookings: allBookings.slice(0, 10).map(b => ({ ...b, salonName: b.salonName ?? "" })),
      topSalons,
    });
  } catch (err) {
    req.log.error({ err }, "Admin dashboard error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
