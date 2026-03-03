import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { User } from '../models/User';
import { comparePassword, hashPassword, signToken } from '../services/auth.service';
import { HttpError } from '../utils/httpError';
import { sendVerificationEmail } from '../services/email.service';

const VERIFICATION_TTL_MS = 10 * 60 * 1000;

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
});

export const registerEmployeeSchema = z.object({
  body: z.object({
    fullName: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(8),
  }),
});

export const verifyEmployeeEmailSchema = z.object({
  body: z.object({
    email: z.string().email(),
    code: z.string().length(6),
  }),
});

export const resendEmployeeVerificationSchema = z.object({
  body: z.object({
    email: z.string().email(),
  }),
});

function toProfile(user: any) {
  return {
    id: user._id,
    employeeNo: user.employeeNo || null,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    isEmailVerified: !!user.isEmailVerified,
    assignedProjects: user.assignedProjects || [],
  };
}

function generateEmployeeNo() {
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `EMP-${suffix}-${Date.now().toString().slice(-4)}`;
}

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function codeHash(code: string) {
  return crypto.createHash('sha256').update(code).digest('hex');
}

async function issueVerificationCode(user: any) {
  const code = generateCode();
  user.emailVerificationCodeHash = codeHash(code);
  user.emailVerificationCodeExpiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);
  await user.save();

  const result = await sendVerificationEmail(user.email, code);
  return {
    via: result.channel,
    devCode: result.channel === 'console' ? code : undefined,
  };
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).populate('assignedProjects', 'name code');
    if (!user) throw new HttpError(401, 'Invalid credentials', 'INVALID_CREDENTIALS');

    const ok = await comparePassword(password, user.passwordHash);
    if (!ok) throw new HttpError(401, 'Invalid credentials', 'INVALID_CREDENTIALS');

    const token = signToken({ id: String(user._id), role: user.role, email: user.email });
    res.json({ token, role: user.role, profile: toProfile(user) });
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await User.findById(req.user?.id)
      .select('role employeeNo fullName email isEmailVerified assignedProjects')
      .populate('assignedProjects', 'name code');
    if (!user) throw new HttpError(401, 'User not found', 'USER_NOT_FOUND');
    res.json({ profile: toProfile(user) });
  } catch (err) {
    next(err);
  }
}

export async function registerEmployee(req: Request, res: Response, next: NextFunction) {
  try {
    const { fullName, email, password } = req.body;
    const normalizedEmail = email.toLowerCase();

    let user = await User.findOne({ email: normalizedEmail });
    if (user && user.isEmailVerified) {
      throw new HttpError(409, 'Email already registered', 'EMAIL_EXISTS');
    }

    if (!user) {
      user = await User.create({
        role: 'EMPLOYEE',
        employeeNo: generateEmployeeNo(),
        fullName,
        email: normalizedEmail,
        passwordHash: await hashPassword(password),
        isEmailVerified: false,
        assignedProjects: [],
      });
    } else {
      user.fullName = fullName;
      user.passwordHash = await hashPassword(password);
      user.isEmailVerified = false;
    }

    const verification = await issueVerificationCode(user);

    res.status(201).json({
      message: 'Verification code sent. Please verify your email to continue.',
      email: user.email,
      verificationSentVia: verification.via,
      devVerificationCode: verification.devCode,
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyEmployeeEmail(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, code } = req.body;
    const user = await User.findOne({ email: email.toLowerCase(), role: 'EMPLOYEE' });
    if (!user) throw new HttpError(404, 'Account not found', 'ACCOUNT_NOT_FOUND');

    if (user.isEmailVerified) {
      return res.json({ message: 'Email already verified' });
    }

    if (!user.emailVerificationCodeHash || !user.emailVerificationCodeExpiresAt) {
      throw new HttpError(400, 'No active verification code. Please request a new code.', 'CODE_MISSING');
    }

    if (new Date(user.emailVerificationCodeExpiresAt).getTime() < Date.now()) {
      throw new HttpError(400, 'Verification code expired. Please request a new code.', 'CODE_EXPIRED');
    }

    if (user.emailVerificationCodeHash !== codeHash(code)) {
      throw new HttpError(400, 'Invalid verification code', 'CODE_INVALID');
    }

    user.isEmailVerified = true;
    user.emailVerificationCodeHash = undefined;
    user.emailVerificationCodeExpiresAt = undefined;
    await user.save();

    res.json({ message: 'Email verified successfully. You can now sign in.' });
  } catch (err) {
    next(err);
  }
}

export async function resendEmployeeVerification(req: Request, res: Response, next: NextFunction) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase(), role: 'EMPLOYEE' });
    if (!user) throw new HttpError(404, 'Account not found', 'ACCOUNT_NOT_FOUND');

    if (user.isEmailVerified) {
      return res.json({ message: 'Email already verified' });
    }

    const verification = await issueVerificationCode(user);
    res.json({
      message: 'Verification code resent.',
      verificationSentVia: verification.via,
      devVerificationCode: verification.devCode,
    });
  } catch (err) {
    next(err);
  }
}
