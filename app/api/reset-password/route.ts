import { NextResponse } from 'next/server';
import { query } from '../../../lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  const { email, newPassword, otp } = await request.json();

  if (!email || !newPassword || !otp) {
    return NextResponse.json({ message: 'Missing required fields.' }, { status: 400 });
  }

  try {
    const userResult = await query('SELECT * FROM users WHERE email = $1', [email]);

    if (userResult.rows.length === 0) {
      return NextResponse.json({ message: 'Invalid email.' }, { status: 400 });
    }

    const user = userResult.rows[0];

    // Verify OTP and expiry
    if (user.otp !== otp || new Date() > new Date(user.otp_expiry)) {
      return NextResponse.json({ message: 'Invalid or expired OTP.' }, { status: 400 });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the user's password and clear OTP fields
    await query('UPDATE users SET password = $1, otp = NULL, otp_expiry = NULL WHERE id = $2', [hashedPassword, user.id]);

    return NextResponse.json({ message: 'Password has been reset successfully.' }, { status: 200 });
  } catch (err) {
    console.error('RESET PASSWORD ERROR:', err);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}