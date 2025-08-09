import type { NextApiRequest, NextApiResponse } from 'next';
import { connectDB } from '@/lib/db';
import { User } from '@/models/user';
import { hashPassword, signToken } from '@/lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  try {
    await connectDB();

    const { email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'User already exists' });

    const hashedPassword = await hashPassword(password);
    const user = await User.create({ email, hashedPassword });

    const token = signToken({ id: user._id, role: user.role });

    res.status(201).json({ token });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}
