import express, { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { sendApiError } from '../utils/apiResponse';

const router: Router = express.Router();

interface SignupRequest {
  email: string;
  password: string;
}

// SIGNUP
router.post("/signup", async (req: Request<{}, {}, SignupRequest>, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendApiError(res, 400, 'credentials_required', 'Email and password are required');
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendApiError(res, 409, 'user_already_exists', 'User already exists');
    }

    const user = new User({ email, password });
    await user.save();

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET || '',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      response: {
        token,
        user: { id: user._id, email: user.email }
      }
    });
  } catch (error) {
    console.error(error);
    sendApiError(res, 500, 'signup_failed', 'Unable to create account');
  }
})

// LOGIN
router.post('/login', async (req: Request<{}, {}, SignupRequest>, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendApiError(res, 400, 'credentials_required', 'Email and password are required');
    }

    const user = await User.findOne({ email });
    if (!user) {
      return sendApiError(res, 401, 'invalid_credentials', 'Invalid credentials');
    }

    const isValid = await user.comparePassword(password);
    if (!isValid) {
      return sendApiError(res, 401, 'invalid_credentials', 'Invalid credentials');
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET || '',
      { expiresIn: '7d' }
    );

    res.json({
      response: {
        token,
        user: { id: user._id, email: user.email }
      }
    });
  } catch (error) {
    console.error(error);
    sendApiError(res, 500, 'login_failed', 'Unable to log in');
  }
});

export default router;
