const { all, get, run } = require('../database');

const publicColumns = 'id, name, email, role, created_at AS createdAt, updated_at AS updatedAt';

function mapUser(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

async function create({ name, email, passwordHash, role = 'member' }) {
  const result = await run(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [name, email, passwordHash, role]
  );

  return findById(result.id);
}

async function findByEmail(email) {
  return get(
    `SELECT id, name, email, password_hash AS passwordHash, role, created_at AS createdAt, updated_at AS updatedAt
     FROM users
     WHERE email = ?`,
    [email]
  );
}

async function findById(id) {
  const row = await get(`SELECT ${publicColumns} FROM users WHERE id = ?`, [id]);
  return mapUser(row);
}

async function list() {
  const rows = await all(`SELECT ${publicColumns} FROM users ORDER BY created_at DESC`);
  return rows.map(mapUser);
}

async function update(id, data) {
  const fields = [];
  const values = [];

  if (data.name !== undefined) {
    fields.push('name = ?');
    values.push(data.name);
  }

  if (data.role !== undefined) {
    fields.push('role = ?');
    values.push(data.role);
  }

  fields.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);

  await run(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
  return findById(id);
}

async function remove(id) {
  return run('DELETE FROM users WHERE id = ?', [id]);
}

module.exports = {
  create,
  findByEmail,
  findById,
  list,
  update,
  remove
};
