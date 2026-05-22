import bcrypt from "bcryptjs";
import { db, pool, usersTable, salonsTable, servicesTable, bookingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  const adminHash = await bcrypt.hash("Admin@123", 10);
  const ownerHash1 = await bcrypt.hash("Owner@123", 10);
  const ownerHash2 = await bcrypt.hash("Owner@123", 10);

  // Insert users
  await db.insert(usersTable).values([
    { email: "admin@stylesync.com", passwordHash: adminHash, name: "Platform Admin", role: "admin", phone: "+91-9876543210" },
    { email: "raju@luckysalon.com", passwordHash: ownerHash1, name: "Raju Kumar", role: "salon_owner", phone: "+91-9845001234" },
    { email: "mohan@modernsalon.com", passwordHash: ownerHash2, name: "Mohan Patil", role: "salon_owner", phone: "+91-9845005678" },
  ]).onConflictDoNothing();

  const users = await db.select().from(usersTable);
  const owner1 = users.find(u => u.email === "raju@luckysalon.com")!;
  const owner2 = users.find(u => u.email === "mohan@modernsalon.com")!;
  console.log("Users seeded:", users.map(u => u.email));

  // Insert salons
  await db.insert(salonsTable).values([
    { name: "Lucky Unisex Salon", address: "Station Road, Haveri, Karnataka", phone: "+91-9845001234", description: "Premium grooming for modern men in Haveri. Haircuts, beard grooming and facial treatments.", rating: "4.7", reviewCount: 142, isActive: true, ownerId: owner1.id },
    { name: "Modern Salon and Spa", address: "MG Road, Haveri, Karnataka", phone: "+91-9845005678", description: "Luxury grooming and spa services in the heart of Haveri.", rating: "4.8", reviewCount: 167, isActive: true, ownerId: owner2.id },
  ]).onConflictDoNothing();

  const salons = await db.select().from(salonsTable);
  const salon1 = salons.find(s => s.ownerId === owner1.id)!;
  const salon2 = salons.find(s => s.ownerId === owner2.id)!;
  console.log("Salons seeded:", salons.map(s => s.name));

  // Insert services
  await db.insert(servicesTable).values([
    { name: "Classic Haircut", description: "Traditional cut with styling", price: "250", duration: 45, category: "hair", isActive: true, salonId: salon1.id },
    { name: "Beard Trim & Shape", description: "Precision beard grooming and shaping", price: "150", duration: 30, category: "beard", isActive: true, salonId: salon1.id },
    { name: "Men's Facial", description: "Deep cleansing facial treatment", price: "500", duration: 60, category: "face", isActive: true, salonId: salon1.id },
    { name: "Hair Colour", description: "Full hair colouring with premium dye", price: "800", duration: 90, category: "hair", isActive: true, salonId: salon1.id },
    { name: "Executive Haircut", description: "Premium cut with hot towel finish", price: "450", duration: 60, category: "hair", isActive: true, salonId: salon2.id },
    { name: "Luxury Shave", description: "Traditional straight razor shave", price: "350", duration: 45, category: "beard", isActive: true, salonId: salon2.id },
    { name: "Head Massage", description: "Relaxing head and scalp massage", price: "300", duration: 30, category: "hair", isActive: true, salonId: salon2.id },
  ]).onConflictDoNothing();

  console.log("Services seeded");

  // Insert bookings
  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  await db.insert(bookingsTable).values([
    { customerName: "Arjun Sharma", customerPhone: "+91-9900001111", customerEmail: "arjun@gmail.com", serviceName: "Classic Haircut", salonId: salon1.id, date: today, time: "10:00", duration: 45, price: "250", status: "confirmed" },
    { customerName: "Vikram Singh", customerPhone: "+91-9900002222", customerEmail: "vikram@gmail.com", serviceName: "Beard Trim & Shape", salonId: salon1.id, date: today, time: "11:30", duration: 30, price: "150", status: "pending" },
    { customerName: "Anil Kumar", customerPhone: "+91-9900003333", serviceName: "Men's Facial", salonId: salon1.id, date: tomorrow, time: "14:00", duration: 60, price: "500", status: "pending" },
    { customerName: "Suresh Naik", customerPhone: "+91-9900004444", serviceName: "Classic Haircut", salonId: salon1.id, date: tomorrow, time: "16:00", duration: 45, price: "250", status: "pending" },
    { customerName: "Rahul Verma", customerPhone: "+91-9900007777", serviceName: "Beard Trim & Shape", salonId: salon1.id, date: yesterday, time: "09:00", duration: 30, price: "150", status: "completed" },
    { customerName: "Rajesh Patil", customerPhone: "+91-9900005555", customerEmail: "rajesh@gmail.com", serviceName: "Executive Haircut", salonId: salon2.id, date: today, time: "09:00", duration: 60, price: "450", status: "completed" },
    { customerName: "Kiran Desai", customerPhone: "+91-9900006666", serviceName: "Luxury Shave", salonId: salon2.id, date: today, time: "15:00", duration: 45, price: "350", status: "confirmed" },
    { customerName: "Manjunath Hegde", customerPhone: "+91-9900008888", serviceName: "Head Massage", salonId: salon2.id, date: tomorrow, time: "11:00", duration: 30, price: "300", status: "pending" },
  ]).onConflictDoNothing();

  console.log("Bookings seeded");
  console.log("\nSeed complete! Login credentials:");
  console.log("  Admin:       admin@stylesync.com / Admin@123");
  console.log("  Salon Owner: raju@luckysalon.com / Owner@123");
  console.log("  Salon Owner: mohan@modernsalon.com / Owner@123");

  await pool.end();
}

seed().catch(console.error);
