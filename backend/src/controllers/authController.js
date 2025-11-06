// Password hashing removed intentionally per request (plain text storage)
import jwt from 'jsonwebtoken'
import pool from '../config/db.js'

export async function login(req, res) {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const [rows] = await pool.query(
      `SELECT u.id, u.password, r.name AS role
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE u.email = ?
       LIMIT 1`,
      [email]
    )

    if (!rows || rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const user = rows[0]
    const ok = password === user.password
    if (!ok) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const secret = process.env.JWT_SECRET || 'dev-secret'
    const token = jwt.sign({ sub: user.id, role: user.role }, secret, { expiresIn: '8h' })

    return res.json({ token, role: user.role })
  } catch (err) {
    console.error('Login error:', err)
    return res.status(500).json({ message: 'Internal server error' })
  }
}

export async function register(req, res) {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    // Force public registration to 'user' role
    const forcedRole = 'user'
    let [roleRows] = await pool.query('SELECT id FROM roles WHERE name = ? LIMIT 1', [forcedRole])
    if (!roleRows || roleRows.length === 0) {
      // Auto-create role if missing
      const [ins] = await pool.query('INSERT INTO roles (name) VALUES (?)', [forcedRole])
      roleRows = [{ id: ins.insertId }]
    }
    const roleId = roleRows[0].id

    // Check if email already exists
    const [userRows] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email])
    if (userRows && userRows.length > 0) {
      return res.status(409).json({ message: 'Email already registered' })
    }

    const [result] = await pool.query(
      'INSERT INTO users (email, password, role_id) VALUES (?, ?, ?)',
      [email, password, roleId]
    )

    const userId = result.insertId
    console.log('[register] created user id:', userId, 'email:', email)
    const secret = process.env.JWT_SECRET || 'dev-secret'
    const token = jwt.sign({ sub: userId, role: forcedRole }, secret, { expiresIn: '8h' })

    return res.status(201).json({ id: userId, token, role: forcedRole })
  } catch (err) {
    console.error('Register error:', err)
    return res.status(500).json({ message: 'Internal server error' })
  }
}

export async function createAdmin(req, res) {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    let [roleRows] = await pool.query('SELECT id FROM roles WHERE name = ? LIMIT 1', ['admin'])
    if (!roleRows || roleRows.length === 0) {
      const [ins] = await pool.query('INSERT INTO roles (name) VALUES (?)', ['admin'])
      roleRows = [{ id: ins.insertId }]
    }
    const roleId = roleRows[0].id

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email])
    if (existing && existing.length > 0) {
      return res.status(409).json({ message: 'Email already registered' })
    }

    const [result] = await pool.query(
      'INSERT INTO users (email, password, role_id) VALUES (?, ?, ?)',
      [email, password, roleId]
    )

    console.log('[createAdmin] created admin id:', result.insertId, 'email:', email)
    return res.status(201).json({ id: result.insertId, role: 'admin' })
  } catch (err) {
    console.error('Create admin error:', err)
    return res.status(500).json({ message: 'Internal server error' })
  }
}

export async function listUsers(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.email, r.name AS role, u.created_at
       FROM users u
       JOIN roles r ON r.id = u.role_id
       ORDER BY u.id DESC`
    )
    return res.json(rows)
  } catch (err) {
    console.error('List users error:', err)
    return res.status(500).json({ message: 'Internal server error' })
  }
}

export async function debugDb(req, res) {
  try {
    const [[dbRow]] = await pool.query('SELECT DATABASE() AS db')
    const [[usersCount]] = await pool.query('SELECT COUNT(*) AS count FROM users')
    const [[rolesCount]] = await pool.query('SELECT COUNT(*) AS count FROM roles')
    return res.json({ database: dbRow?.db, users: usersCount.count, roles: rolesCount.count })
  } catch (err) {
    console.error('Debug DB error:', err)
    return res.status(500).json({ message: 'Internal server error' })
  }
}


