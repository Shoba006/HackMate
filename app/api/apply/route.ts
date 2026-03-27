import { NextResponse } from 'next/server';

import dbConnect from '@/lib/db';
import { Application, Team } from '@/models/schema';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { teamId, role, rating, description, applicantId } = body as {
      teamId?: string;
      role?: string;
      rating?: number;
      description?: string;
      applicantId?: string;
    };

    if (!teamId || !role || typeof rating !== 'number' || !description || !applicantId) {
      return NextResponse.json({ error: 'Missing required application fields.' }, { status: 400 });
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5.' }, { status: 400 });
    }

    if (String(description).trim().length < 50) {
      return NextResponse.json(
        { error: 'Interesting Experience must be at least 50 characters.' },
        { status: 400 },
      );
    }

    await dbConnect();

    const team = await Team.findById(teamId).lean();
    if (!team) return NextResponse.json({ error: 'Team not found.' }, { status: 404 });

    if (!Array.isArray(team.rolesOpen) || !team.rolesOpen.includes(role)) {
      return NextResponse.json({ error: 'Selected role is not open for this team.' }, { status: 400 });
    }

    const app = await Application.create({
      applicantId,
      teamId,
      role,
      rating,
      description,
      status: 'pending',
    });

    return NextResponse.json(
      {
        application: {
          _id: app._id.toString(),
          status: app.status,
        },
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: 'Failed to submit application.' }, { status: 500 });
  }
}

