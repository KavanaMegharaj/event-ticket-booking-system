import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type Database from 'better-sqlite3';
import { AppError } from '../errors/AppError';
import { getJwtSecret } from '../middleware/authMiddleware';
import type { PublicUser, UserRole } from '../types';

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: string;
}

export interface RegisterInput {
  name?: unknown;
  email?: unknown;
  password?: unknown;
  adminCode?: unknown;
}

export interface LoginInput {
  email?: unknown;
  password?: unknown;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class AuthService {
  constructor(private readonly db: Database.Database) {}

  public register(input: RegisterInput): AuthResult {
    const name = typeof input.name === 'string' ? input.name.trim() : '';
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';

    if (!name) {
      throw new AppError(400, 'Name is required.');
    }
    if (!EMAIL_REGEX.test(email)) {
      throw new AppError(400, 'A valid email address is required.');
    }
    if (password.length < 6) {
      throw new AppError(400, 'Password must be at least 6 characters long.');
    }

    let role: UserRole = 'user';
    if (input.adminCode !== undefined && input.adminCode !== '') {
      const configuredCode = process.env.ADMIN_REGISTRATION_CODE || 'ADMIN2026';
      if (input.adminCode !== configuredCode) {
        throw new AppError(403, 'Invalid admin registration code.');
      }
      role = 'admin';
    }

    const existing = this.db
      .prepare('SELECT id FROM users WHERE email = ?')
      .get(email) as { id: string } | undefined;

    if (existing) {
      throw new AppError(409, 'An account with this email already exists.');
    }

    const id = crypto.randomUUID();
    const passwordHash = bcrypt.hashSync(password, 10);
    const createdAt = new Date().toISOString();

    this.db
      .prepare(
        `INSERT INTO users (id, name, email, password_hash, role, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(id, name, email, passwordHash, role, createdAt);

    const user: PublicUser = { id, name, email, role, createdAt };
    const token = this.signToken(user);

    return { token, user };
  }

  public login(input: LoginInput): AuthResult {
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';

    if (!email || !password) {
      throw new AppError(400, 'Email and password are required.');
    }

    const row = this.db
      .prepare('SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = ?')
      .get(email) as UserRow | undefined;

    if (!row || !bcrypt.compareSync(password, row.password_hash)) {
      throw new AppError(401, 'Invalid email or password.');
    }

    const user: PublicUser = {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      createdAt: row.created_at,
    };
    const token = this.signToken(user);

    return { token, user };
  }

  private signToken(user: PublicUser): string {
    return jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      getJwtSecret(),
      { expiresIn: '24h' }
    );
  }
}
