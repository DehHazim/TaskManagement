const { all, get, run } = require('../database');

function mapTask(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    dueDate: row.dueDate,
    ownerId: row.ownerId,
    ownerName: row.ownerName,
    createdBy: row.createdBy,
    createdByName: row.createdByName,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

const taskSelect = `
  SELECT
    tasks.id,
    tasks.title,
    tasks.description,
    tasks.status,
    tasks.priority,
    tasks.due_date AS dueDate,
    tasks.owner_id AS ownerId,
    owner.name AS ownerName,
    tasks.created_by AS createdBy,
    creator.name AS createdByName,
    tasks.created_at AS createdAt,
    tasks.updated_at AS updatedAt
  FROM tasks
  JOIN users owner ON owner.id = tasks.owner_id
  JOIN users creator ON creator.id = tasks.created_by
`;

async function create({ title, description, status, priority, dueDate, ownerId, createdBy }) {
  const result = await run(
    `INSERT INTO tasks (title, description, status, priority, due_date, owner_id, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      title,
      description || null,
      status || 'todo',
      priority || 'medium',
      dueDate || null,
      ownerId,
      createdBy
    ]
  );

  return findById(result.id);
}

async function findById(id) {
  const row = await get(`${taskSelect} WHERE tasks.id = ?`, [id]);
  return mapTask(row);
}

async function list(filters = {}) {
  const where = [];
  const values = [];

  if (filters.status) {
    where.push('tasks.status = ?');
    values.push(filters.status);
  }

  if (filters.priority) {
    where.push('tasks.priority = ?');
    values.push(filters.priority);
  }

  if (filters.ownerId) {
    where.push('tasks.owner_id = ?');
    values.push(filters.ownerId);
  }

  const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const rows = await all(`${taskSelect} ${whereClause} ORDER BY tasks.created_at DESC`, values);
  return rows.map(mapTask);
}

async function update(id, data) {
  const fields = [];
  const values = [];

  const fieldMap = {
    title: 'title',
    description: 'description',
    status: 'status',
    priority: 'priority',
    dueDate: 'due_date',
    ownerId: 'owner_id'
  };

  Object.entries(fieldMap).forEach(([inputKey, column]) => {
    if (data[inputKey] !== undefined) {
      fields.push(`${column} = ?`);
      values.push(data[inputKey]);
    }
  });

  fields.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);

  await run(`UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`, values);
  return findById(id);
}

async function remove(id) {
  return run('DELETE FROM tasks WHERE id = ?', [id]);
}

module.exports = {
  create,
  findById,
  list,
  update,
  remove
};
