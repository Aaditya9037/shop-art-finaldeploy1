import { NextResponse } from 'next/server';
import { query } from '../../../lib/db';
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function POST(request: Request) {
  const { identifier } = await request.json();
  console.log('Received identifier for OTP request:', identifier);

  if (!identifier) {
    return NextResponse.json({ message: 'Please provide an email address.' }, { status: 400 });
  }

  try {
    const result = await query('SELECT * FROM users WHERE email = $1', [identifier]);
    console.log('Database query result for identifier:', result.rows);

    if (result.rows.length > 0) {
      const user = result.rows[0];
      const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // OTP valid for 10 minutes

      // Save OTP and expiry to the database
      await query('UPDATE users SET otp = $1, otp_expiry = $2 WHERE id = $3', [otp, otpExpiry, user.id]);

      // Send OTP via email using Resend
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_USER, // Sender address
          to: user.email, // List of recipients
          subject: 'Password Reset OTP', // Subject line
          html: `<p>Your OTP for password reset is: <strong>${otp}</strong>. It is valid for 10 minutes.</p>`, // HTML body
        });
      } catch (emailError) {
        console.error('NODEMAILER EMAIL SEND ERROR:', emailError);
        // Optionally, you could return a different status or message here if email sending is critical
      }

      return NextResponse.json({ message: 'If an account with that email exists, an OTP has been sent to your email.' }, { status: 200 });
    } else {
      // We send the same message whether the user is found or not to prevent email enumeration attacks.
      return NextResponse.json({ message: 'If an account with that email exists, an OTP has been sent to your email.' }, { status: 200 });
    }
  } catch (err) {
    console.error('FORGOT PASSWORD ERROR:', err);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
