
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import jwt from 'jsonwebtoken';
import path from 'path';

// Load env from current directory
dotenv.config({ path: path.join(process.cwd(), '.env') });

async function debugSystem() {
    console.log('--- DEBUG START ---');
    
    // 1. Check ENV loading
    console.log('\n1. Environment Variables check:');
    console.log('SMTP_HOST:', process.env.SMTP_HOST || '(missing)');
    console.log('SMTP_USER:', process.env.SMTP_USER || '(missing)');
    console.log('JWT_SECRET present:', !!process.env.JWT_SECRET);
    console.log('JWT_SECRET length:', process.env.JWT_SECRET?.length || 0);

    // 2. Test JWT
    console.log('\n2. JWT Verification:');
    const secret = process.env.JWT_SECRET || 'default';
    if (secret === 'your-super-secret-jwt-key-change-in-production') {
        console.warn('⚠️ WARNING: using default JWT secret!');
    } else {
        console.log('✅ Using custom JWT secret');
    }

    const payload = { userId: '123', email: 'test@example.com' };
    const token = jwt.sign(payload, secret, { expiresIn: '1h' });
    console.log('Token generated:', token.substring(0, 20) + '...');
    
    try {
        const decoded = jwt.verify(token, secret);
        console.log('✅ Token Verified successfully:', decoded);
    } catch (e) {
        console.error('❌ Token Verification Failed:', e);
    }

    // 3. Test Email
    console.log('\n3. Email Sending Test:');
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
        console.log('❌ Skipping Email Test: Missing SMTP credentials in .env');
        return;
    }

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_PORT === '465', 
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        },
        debug: true, // Enable nodemailer debug output
        logger: true // Enable nodemailer logging
    });

    try {
        console.log('Attempting to check connection...');
        await transporter.verify();
        console.log('✅ SMTP Connection Established!');

        console.log('Attempting to send test email...');
        const info = await transporter.sendMail({
            from: process.env.SMTP_USER,
            to: process.env.SMTP_USER, // Send to self
            subject: "Debug Test Email",
            text: "If you receive this, your production email is working!"
        });
        console.log('✅ Email sent successfully!');
        console.log('Message ID:', info.messageId);
    } catch (error: any) {
        console.error('❌ Email Test Failed:', error);
        if (error.code === 'EAUTH') {
            console.error('Hint: Check your username/password. If Gmail, did you use an App Password?');
        }
    }
    console.log('\n--- DEBUG END ---');
}

debugSystem();
