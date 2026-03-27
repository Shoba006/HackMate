import { NextResponse } from 'next/server';

import dbConnect from '@/lib/db';
import { User } from '@/models/schema';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      fullName,
      uid,
      gmail,
      phone,
      dept,
      year,
    } = body as {
      fullName?: string;
      uid?: string;
      gmail?: string;
      phone?: string;
      dept?: string;
      year?: string;
    };

    if (!fullName || !uid || !gmail || !phone || !dept || !year) {
      return NextResponse.json(
        { error: 'Missing required fields.' },
        { status: 400 },
      );
    }

    await dbConnect();

    const user = await User.create({
      name: fullName,
      uid,
      email: gmail,
      phone,
      dept,
      year,
      points: 0,
    });

    return NextResponse.json(
      {
        user: {
          _id: user._id.toString(),
          uid: user.uid,
          name: user.name,
          email: user.email,
          points: user.points ?? 0,
        },
      },
      { status: 201 },
    );
  } catch (err: unknown) {
    // Duplicate UID from unique constraint
    const e = err as { code?: number } | null;
    if (e?.code === 11000) {
      return NextResponse.json(
        { error: 'UID already exists. Please use a different UID.' },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: 'Registration failed. Please try again.' },
      { status: 500 },
    );
  }
}

