import pool from '../config/db.js'

export default async function seedInitialAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL
  const adminPassword = process.env.ADMIN_PASSWORD

  try {
    // Check if any admin exists
    const [[row]] = await pool.query(
      `SELECT COUNT(*) AS count
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE r.name = 'admin'`
    )
    if (row.count > 0) {
      console.log('[seedAdmin] Admin already exists, skipping')
      return
    }

    if (!adminEmail || !adminPassword) {
      console.warn('[seedAdmin] No ADMIN_EMAIL/ADMIN_PASSWORD provided; cannot create initial admin')
      return
    }

    // Ensure admin role id exists
    let [roleRows] = await pool.query('SELECT id FROM roles WHERE name = ? LIMIT 1', ['admin'])
    if (!roleRows || roleRows.length === 0) {
      const [ins] = await pool.query('INSERT INTO roles (name) VALUES (?)', ['admin'])
      roleRows = [{ id: ins.insertId }]
    }
    const roleId = roleRows[0].id

    const [result] = await pool.query(
      'INSERT INTO users (email, password, role_id) VALUES (?, ?, ?)',
      [adminEmail, adminPassword, roleId]
    )
    console.log('[seedAdmin] Created initial admin id:', result.insertId, 'email:', adminEmail)
  } catch (err) {
    console.error('[seedAdmin] Error creating initial admin:', err)
  }
}


