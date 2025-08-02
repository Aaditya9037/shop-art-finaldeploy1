import { NextResponse } from 'next/server';
import { query } from '../../../lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  const { email, username, password, role } = await request.json();

  if (!email || !username || !password) {
    return NextResponse.json({ message: 'Email, username, and password are required' }, { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    await query('INSERT INTO users (email, username, password, role) VALUES ($1, $2, $3, $4)', [
      email,
      username,
      hashedPassword,
      role || 'customer',
    ]);
    return NextResponse.json({ message: 'Signup successful!' }, { status: 201 });
  } catch (err: any) {
    if (err.code === '23505') { // Unique violation error code for PostgreSQL
      return NextResponse.json({ message: 'User with this email or username already exists' }, { status: 409 });
    } else {
      console.error('SIGNUP ERROR:', err);
      return NextResponse.json({ message: 'Signup failed' }, { status: 500 });
    }
  }
}