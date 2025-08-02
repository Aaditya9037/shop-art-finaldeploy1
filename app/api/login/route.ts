
import { NextResponse } from 'next/server';
import { query } from '../../../lib/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export async function POST(request: Request) {
  const { usernameOrEmail, password } = await request.json();

  try {
    const result = await query('SELECT * FROM users WHERE email = $1 OR username = $2', [usernameOrEmail, usernameOrEmail]);

    if (result.rows.length > 0) {
      const user = result.rows[0];
      const passwordMatch = await bcrypt.compare(password, user.password);

      if (passwordMatch) {
        const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET || 'your-secret-key', {
          expiresIn: '1h',
        });
        return NextResponse.json({ message: 'Login successful!', token }, { status: 200 });
      } else {
        return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
      }
    } else {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }
  } catch (err) {
    console.error('LOGIN ERROR:', err);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
