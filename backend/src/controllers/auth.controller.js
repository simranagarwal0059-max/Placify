const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/user.model');
const { createToken, verifyToken } = require('../utils/jwt');
const sendMail = require('../utils/mailer');

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const issueTokens = async (user) => {
  const accessToken = createToken({ id: user._id, role: user.role }, process.env.JWT_SECRET, '15m');
  const refreshToken = createToken({ id: user._id, role: user.role }, process.env.JWT_REFRESH_SECRET, '7d');
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();
  return { accessToken, refreshToken };
};

const setRefreshCookie = (res, refreshToken) => {
  const isProduction = process.env.NODE_ENV === 'production';
  const secure = isProduction;
  const sameSite = secure ? 'None' : 'Lax';

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure,
    sameSite,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const register = async (req, res, next) => {
  try {
    const { name, email, password, role, enrollmentNumber, batchYear, universityEmail } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Email already in use' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const isDev = process.env.NODE_ENV === 'development';

    let status = 'active';
    if (role === 'alumni') {
      status = isDev ? 'verified' : 'pending';
    }

    const user = await User.create({
      name,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role,
      enrollmentNumber,
      batchYear,
      universityEmail,
      verificationToken: isDev ? undefined : verificationToken,
      isEmailVerified: isDev,
      status,
    });

    if (isDev) {
      return res.status(201).json({
        success: true,
        message: 'Account created successfully. You can login now.',
        data: { user: { id: user._id, name: user.name, email: user.email, role: user.role } },
      });
    }

    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}&id=${user._id}`;

    try {
      await sendMail({
        to: user.email,
        subject: 'Verify your Campus Network email',
        text: `Verify your account by visiting ${verificationUrl}`,
        html: `<p>Please verify your email by clicking the link below:</p><p><a href="${verificationUrl}">${verificationUrl}</a></p>`,
      });
    } catch (mailErr) {
      // Don't fail registration if email can't be sent (local dev or missing SMTP)
      // Log and continue — admin can re-send verification later.
      console.warn('Email delivery failed during registration:', mailErr && mailErr.message ? mailErr.message : mailErr);
    }

    return res.status(201).json({
      success: true,
      message: 'Account created. Verify your email to continue.',
      data: { user: { id: user._id, name: user.name, email: user.email, role: user.role } },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const { password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const passwordMatched = await bcrypt.compare(password, user.password);
    if (!passwordMatched) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: 'Email verification required. Please check your inbox or contact admin.',
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'This account has been suspended' });
    }

    user.lastLogin = new Date();
    const { accessToken, refreshToken: newRefreshToken } = await issueTokens(user);
    setRefreshCookie(res, newRefreshToken);

    return res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
        },
        accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Refresh token missing' });
    }

    let decoded;
    try {
      decoded = verifyToken(token, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      return res.status(401).json({ success: false, message: 'Refresh token invalid or expired' });
    }

    const user = await User.findById(decoded.id).select('+refreshTokenHash');
    if (!user || user.refreshTokenHash !== hashToken(token)) {
      // Token reuse or a stale/revoked token — force re-authentication.
      if (user) {
        user.refreshTokenHash = undefined;
        await user.save();
      }
      return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }

    const { accessToken, refreshToken: newRefreshToken } = await issueTokens(user);
    setRefreshCookie(res, newRefreshToken);

    return res.json({ success: true, data: { accessToken } });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      try {
        const decoded = verifyToken(token, process.env.JWT_REFRESH_SECRET);
        await User.findByIdAndUpdate(decoded.id, { $unset: { refreshTokenHash: 1 } });
      } catch (err) {
        // Token already invalid/expired — nothing server-side left to revoke.
      }
    }

    res.clearCookie('refreshToken', {
      path: '/',
      httpOnly: true,
      sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
      secure: process.env.NODE_ENV === 'production',
    });
    return res.json({ success: true, message: 'Logged out' });
  } catch (error) {
    next(error);
  }
};

const verifyEmail = async (req, res, next) => {
  try {
    const { token, id } = req.query;

    if (!token || !id) {
      return res.status(400).json({ success: false, message: 'Verification token invalid' });
    }

    const user = await User.findOne({ _id: id, verificationToken: token }).select('+verificationToken');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Verification link invalid or expired' });
    }

    user.isEmailVerified = true;
    user.verificationToken = undefined;
    if (user.role === 'alumni') {
      user.status = 'pending';
    } else {
      user.status = 'active';
    }

    const { accessToken, refreshToken: newRefreshToken } = await issueTokens(user);
    setRefreshCookie(res, newRefreshToken);

    return res.json({
      success: true,
      message: 'Email verified successfully',
      data: {
        accessToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(200).json({ success: true, message: 'If the email exists, a reset link has been sent' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000;
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}&id=${user._id}`;
    try {
      await sendMail({
        to: user.email,
        subject: 'Reset your Campus Network password',
        text: `Reset your password by visiting ${resetUrl}`,
        html: `<p>Reset your password by clicking the link below:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
      });
    } catch (mailErr) {
      console.warn('Email delivery failed during password reset:', mailErr && mailErr.message ? mailErr.message : mailErr);
    }

    return res.json({ success: true, message: 'If the email exists, a reset link has been sent' });
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, id, password } = req.body;
    if (!token || !id || !password) {
      return res.status(400).json({ success: false, message: 'Invalid request' });
    }

    const user = await User.findOne({
      _id: id,
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    }).select('+resetPasswordToken +resetPasswordExpires');
    if (!user) {
      return res.status(400).json({ success: false, message: 'Reset token invalid or expired' });
    }

    user.password = await bcrypt.hash(password, 12);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.refreshTokenHash = undefined;
    await user.save();

    return res.json({ success: true, message: 'Password successfully reset' });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res) => {
  const { user } = req;
  return res.json({ success: true, data: { user } });
};

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  verifyEmail,
  forgotPassword,
  resetPassword,
  getMe,
};
