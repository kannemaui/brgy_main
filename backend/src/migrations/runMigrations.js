import fs from 'fs/promises'
import path from 'path'
import mysql from 'mysql2/promise'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.resolve(__dirname, '../../.env') })

async function readSql(file) {
  const full = path.resolve(__dirname, file)
  try {
    return await fs.readFile(full, 'utf8')
  } catch (e) {
    return ''
  }
}

function splitStatements(sql) {
  return sql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0)
}

export default async function runMigrations() {
  const host = process.env.DB_HOST || 'localhost'
  const user = process.env.DB_USER || 'root'
  const password = process.env.DB_PASSWORD || ''
  const database = process.env.DB_DATABASE || 'barangay_bis'

  // 1) Ensure database exists using a connection without a default DB
  const conn = await mysql.createConnection({ host, user, password })
  await conn.execute(`CREATE DATABASE IF NOT EXISTS \`${database}\``)
  await conn.end()

  // 2) Use pooled connection to the target DB for the rest
  const pool = await mysql.createPool({ host, user, password, database, multipleStatements: false })

  const files = [
    './full_schema.sql',
    // legacy files still supported if present
    './schema.sql',
    './roles_users.sql',
  ]

  for (const f of files) {
    const sql = await readSql(f)
    if (!sql) continue
    const statements = splitStatements(sql)
    for (const stmt of statements) {
      try {
        await pool.query(stmt)
      } catch (e) {
        // Ignore errors for idempotent migrations like CREATE IF NOT EXISTS/duplicates
      }
    }
  }

  await pool.end()
}


