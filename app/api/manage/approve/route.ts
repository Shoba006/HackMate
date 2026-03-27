import { NextResponse } from 'next/server';

import dbConnect from '@/lib/db';
import { Application, User } from '@/models/schema';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { applicationId, decision } = body as {
      applicationId?: string;
      decision?: 'approve' | 'reject' | 'approved' | 'rejected';
    };

    if (!applicationId || !decision) {
      return NextResponse.json({ error: 'Missing applicationId/decision.' }, { status: 400 });
    }

    await dbConnect();

    const application = await Application.findById(applicationId);
    if (!application) return NextResponse.json({ error: 'Application not found.' }, { status: 404 });

    const shouldApprove = decision === 'approve' || decision === 'approved';
    const nextStatus = shouldApprove ? 'approved' : 'rejected';

    // If already decided, return current state (prevents double points).
    if (application.status === 'approved' || application.status === 'rejected') {
      const applicant = await User.findById(application.applicantId).lean();
      return NextResponse.json(
        {
          applicationId: application._id.toString(),
          status: application.status,
          points: applicant?.points ?? 0,
        },
        { status: 200 },
      );
    }

    const applicantId = application.applicantId;

    application.status = nextStatus;
    await application.save();

    let updatedPoints = 0;
    if (shouldApprove) {
      const user = await User.findById(applicantId);
      if (!user) return NextResponse.json({ error: 'Applicant user not found.' }, { status: 404 });
      user.points = (user.points ?? 0) + 10;
      await user.save();
      updatedPoints = user.points ?? 0;
    } else {
      const user = await User.findById(applicantId).lean();
      updatedPoints = user?.points ?? 0;
    }

    return NextResponse.json(
      {
        applicationId: application._id.toString(),
        status: application.status,
        applicantId: applicantId.toString(),
        points: updatedPoints,
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json({ error: 'Failed to process decision.' }, { status: 500 });
  }
}

