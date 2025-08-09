import type { NextApiRequest, NextApiResponse } from 'next';
import { connectDB } from '@/lib/db';
import { User } from '@/models/user';
import { comparePassword, signToken } from '@/lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  try {
    await connectDB();

    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.status(404).json({ error: 'User not found' });

    const match = await comparePassword(password, user.hashedPassword);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    const token = signToken({ id: user._id, role: user.role });
    res.status(200).json({ token });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}
