import { Request, Response } from 'express';
import { User } from '../models/User.js';
import { generateToken } from '../middlewares/authMiddleware.js';
import { IUserInput } from '../types/index.js';
import nodemailer from 'nodemailer';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name } = req.body as IUserInput;

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(400).json({
        success: false,
        error: 'Email already registered'
      });
      return;
    }

    // Create new user
    const user = await User.create({
      email: email.toLowerCase(),
      password,
      name
    });

    // Generate token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email
    });

    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: user._id,
          email: user.email,
          name: user.name
        }
      },
      message: 'User registered successfully'
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Error registering user'
    });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
      return;
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
      return;
    }

    // Generate token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email
    });

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user._id,
          email: user.email,
          name: user.name
        }
      },
      message: 'Login successful'
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Error logging in'
    });
  }
};

export const getProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    // @ts-expect-error - user is attached by auth middleware
    const userId = req.user?.userId;
    
    const user = await User.findById(userId).select('-password');
    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found'
      });
      return;
    }

    res.json({
      success: true,
      data: {
        id: user._id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Error fetching profile'
    });
  }
};

export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    // @ts-expect-error - user is attached by auth middleware
    const userId = req.user?.userId;
    const { name, email } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found'
      });
      return;
    }

    if (name) user.name = name;
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        res.status(400).json({
          success: false,
          error: 'Email already in use'
        });
        return;
      }
      user.email = email.toLowerCase();
    }

    await user.save();

    res.json({
      success: true,
      data: {
        id: user._id,
        email: user.email,
        name: user.name
      },
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Error updating profile'
    });
  }
};

export const requestPasswordReset = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ success: false, error: 'Email is required' });
      return;
    }
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // Return success even if user not found for security
      res.json({
        success: true,
        message: 'If the email exists, a verification code has been sent.'
      });
      return;
    }

    // Generate 6 digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordCode = code;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    await user.save();

    // REAL EMAIL SERVICE (Ethereal)
    // We use hardcoded verification credentials for this demo to avoid "createTestAccount" latency on every request
    // In a real app, these would be in process.env
    const fs = require('fs');
    const path = require('path');

    // Hardcoded Ethereal credentials (generated once for stability)
    // If these expire or fail, we'll hit the catch block and use file fallback
    // If these expire or fail, we'll hit the catch block and use file fallback
    // const testAccount = { ... } // Unused in this version

    let emailUrl = null;
    let transporter;

    // Check for Production SMTP Configuration
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
        console.log('[EMAIL] Using Production SMTP:', process.env.SMTP_HOST);
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT) || 587,
            secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });
    } else {
        // Fallback to Ethereal (Development)
        console.log('[EMAIL] Using Ethereal (Dev Mode)');
        try {
            const account = await Promise.race([
                nodemailer.createTestAccount(),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout creating account')), 10000))
            ]);
            
            transporter = nodemailer.createTransport({
                host: 'smtp.ethereal.email',
                port: 587,
                secure: false, 
                auth: {
                    user: account.user,
                    pass: account.pass
                },
            });
        } catch (err) {
             console.error('Failed to create Ethereal account, skipping email transport creation');
        }
    }

    try {
      if (transporter) {
        const info = await transporter.sendMail({
            from: process.env.SMTP_FROM || '"OrdemService Support" <noreply@ordemservice.com>',
            to: email,
            subject: "Password Reset Verification Code",
            text: `Your verification code is: ${code}`,
            html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                <h2 style="color: #6366f1;">Password Reset Code</h2>
                <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; font-size: 24px; font-weight: bold; text-align: center; margin: 20px 0;">
                ${code}
                </div>
            </div>
            `
        });

        console.log("[EMAIL SENT] ID: %s", info.messageId);
        // Only get preview URL if it's Ethereal
        if (info.messageId && !process.env.SMTP_HOST) {
             emailUrl = nodemailer.getTestMessageUrl(info);
             console.log("[EMAIL PREVIEW] URL: %s", emailUrl);
        }
      } else {
          throw new Error('No email transporter available');
      }

    } catch (emailError) {
      console.error("Email sending failed:", emailError);
    }

    // 2. ALWAYS write to local file as backup (Guarantees user gets the code)
    const mockEmailPath = path.join(process.cwd(), 'mock_email_inbox.txt');
    const emailContent = `[${new Date().toISOString()}] To: ${email} | Code: ${code} ${emailUrl ? `| Preview: ${emailUrl}` : '(Local Only)'}\n`;
    
    try {
      fs.appendFileSync(mockEmailPath, emailContent);
      console.log(`[BACKUP EMAIL] Written to ${mockEmailPath}`);
    } catch (fileError) {
      console.error("Failed to write to mock file:", fileError);
    }

    res.json({
      success: true,
      data: { previewUrl: emailUrl },
      message: emailUrl 
        ? 'Code sent! Check backend console for Preview URL.' 
        : 'Email service busy. Code written to backend/mock_email_inbox.txt'
    });
  } catch (error: any) {
    console.error('Request reset error details:', error);
    res.status(500).json({
      success: false,
      error: `Server Error: ${error.message || 'Unknown error'}`
    });
  }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, code, newPassword } = req.body;
    
    const user = await User.findOne({ 
      email: email.toLowerCase(),
      resetPasswordCode: code,
      resetPasswordExpires: { $gt: new Date() }
    });

    if (!user) {
      res.status(400).json({
        success: false,
        error: 'Invalid or expired verification code'
      });
      return;
    }

    user.password = newPassword;
    user.resetPasswordCode = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      error: 'Error resetting password'
    });
  }
};
