require('dotenv').config();

const bcrypt = require('bcryptjs');
const { close, initializeDatabase, get, run } = require('.');

async function seed() {
  await initializeDatabase();

  const existingAdmin = await get('SELECT id FROM users WHERE email = ?', ['admin@example.com']);
  if (existingAdmin) {
    console.log('Seed skipped: admin@example.com already exists.');
    return;
  }

  const passwordHash = await bcrypt.hash('Admin@123', 10);
  const admin = await run(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    ['Admin User', 'admin@example.com', passwordHash, 'admin']
  );

  await run(
    `INSERT INTO tasks (title, description, status, priority, owner_id, created_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      'Prepare sprint planning',
      'Create the initial backlog and align task priorities.',
      'todo',
      'high',
      admin.id,
      admin.id
    ]
  );

  console.log('Database seeded successfully.');
  console.log('Admin login: admin@example.com / Admin@123');
}

seed()
  .then(() => close())
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  });
