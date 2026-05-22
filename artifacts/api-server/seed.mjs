import bcrypt from "bcryptjs";
import pg from "pg";
const { Pool } = pg;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const adminHash = await bcrypt.hash("Admin@123", 10);
const ownerHash1 = await bcrypt.hash("Owner@123", 10);
const ownerHash2 = await bcrypt.hash("Owner@123", 10);

await pool.query(`INSERT INTO users (email, password_hash, name, role, phone) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (email) DO NOTHING`, ['admin@stylesync.com', adminHash, 'Platform Admin', 'admin', '+91-9876543210']);
await pool.query(`INSERT INTO users (email, password_hash, name, role, phone) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (email) DO NOTHING`, ['raju@luckysalon.com', ownerHash1, 'Raju Kumar', 'salon_owner', '+91-9845001234']);
await pool.query(`INSERT INTO users (email, password_hash, name, role, phone) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (email) DO NOTHING`, ['mohan@modernsalon.com', ownerHash2, 'Mohan Patil', 'salon_owner', '+91-9845005678']);

const { rows: users } = await pool.query("SELECT id, email, role FROM users ORDER BY id");
console.log("Users:", JSON.stringify(users));

const owner1 = users.find(u => u.email === 'raju@luckysalon.com');
const owner2 = users.find(u => u.email === 'mohan@modernsalon.com');

await pool.query(`INSERT INTO salons (name, address, phone, description, rating, review_count, is_active, owner_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING`, ['Lucky Unisex Salon', 'Station Road, Haveri', '+91-9845001234', 'Premium grooming for modern men in Haveri', 4.7, 142, true, owner1.id]);
await pool.query(`INSERT INTO salons (name, address, phone, description, rating, review_count, is_active, owner_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING`, ['Modern Salon and Spa', 'MG Road, Haveri', '+91-9845005678', 'Luxury grooming and spa services', 4.8, 167, true, owner2.id]);

const { rows: salons } = await pool.query("SELECT id, name, owner_id FROM salons ORDER BY id");
console.log("Salons:", JSON.stringify(salons));

const salon1 = salons.find(s => s.owner_id === owner1.id);
const salon2 = salons.find(s => s.owner_id === owner2.id);

await pool.query(`INSERT INTO services (name, description, price, duration, category, is_active, salon_id) VALUES ($1,$2,$3,$4,$5,$6,$7)`, ['Classic Haircut', 'Traditional cut with styling', 250, 45, 'hair', true, salon1.id]);
await pool.query(`INSERT INTO services (name, description, price, duration, category, is_active, salon_id) VALUES ($1,$2,$3,$4,$5,$6,$7)`, ['Beard Trim & Shape', 'Precision beard grooming', 150, 30, 'beard', true, salon1.id]);
await pool.query(`INSERT INTO services (name, description, price, duration, category, is_active, salon_id) VALUES ($1,$2,$3,$4,$5,$6,$7)`, ["Men's Facial", 'Deep cleansing facial treatment', 500, 60, 'face', true, salon1.id]);
await pool.query(`INSERT INTO services (name, description, price, duration, category, is_active, salon_id) VALUES ($1,$2,$3,$4,$5,$6,$7)`, ['Executive Haircut', 'Premium cut with hot towel finish', 450, 60, 'hair', true, salon2.id]);
await pool.query(`INSERT INTO services (name, description, price, duration, category, is_active, salon_id) VALUES ($1,$2,$3,$4,$5,$6,$7)`, ['Luxury Shave', 'Traditional straight razor shave', 350, 45, 'beard', true, salon2.id]);

const today = new Date().toISOString().split('T')[0];
const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

await pool.query(`INSERT INTO bookings (customer_name, customer_phone, customer_email, service_name, salon_id, date, time, duration, price, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, ['Arjun Sharma', '+91-9900001111', 'arjun@gmail.com', 'Classic Haircut', salon1.id, today, '10:00', 45, 250, 'confirmed']);
await pool.query(`INSERT INTO bookings (customer_name, customer_phone, customer_email, service_name, salon_id, date, time, duration, price, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, ['Vikram Singh', '+91-9900002222', 'vikram@gmail.com', 'Beard Trim & Shape', salon1.id, today, '11:30', 30, 150, 'pending']);
await pool.query(`INSERT INTO bookings (customer_name, customer_phone, customer_email, service_name, salon_id, date, time, duration, price, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, ['Anil Kumar', '+91-9900003333', null, "Men's Facial", salon1.id, tomorrow, '14:00', 60, 500, 'pending']);
await pool.query(`INSERT INTO bookings (customer_name, customer_phone, customer_email, service_name, salon_id, date, time, duration, price, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, ['Suresh Naik', '+91-9900004444', null, 'Classic Haircut', salon1.id, tomorrow, '16:00', 45, 250, 'pending']);
await pool.query(`INSERT INTO bookings (customer_name, customer_phone, customer_email, service_name, salon_id, date, time, duration, price, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, ['Rahul Verma', '+91-9900007777', null, 'Beard Trim & Shape', salon1.id, yesterday, '09:00', 30, 150, 'completed']);
await pool.query(`INSERT INTO bookings (customer_name, customer_phone, customer_email, service_name, salon_id, date, time, duration, price, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, ['Rajesh Patil', '+91-9900005555', 'rajesh@gmail.com', 'Executive Haircut', salon2.id, today, '09:00', 60, 450, 'completed']);
await pool.query(`INSERT INTO bookings (customer_name, customer_phone, customer_email, service_name, salon_id, date, time, duration, price, status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, ['Kiran Desai', '+91-9900006666', null, 'Luxury Shave', salon2.id, today, '15:00', 45, 350, 'confirmed']);

console.log("Seeding complete!");
await pool.end();
