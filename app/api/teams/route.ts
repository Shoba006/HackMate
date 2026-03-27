import { NextResponse } from 'next/server';

import dbConnect from '@/lib/db';
import { Application, Team } from '@/models/schema';

type LeanObjectId = { toString(): string };

type LeanTeam = {
  _id: LeanObjectId;
  hackathonName: string;
  problemStatement: string;
  deadline: Date;
  rolesOpen: string[];
};

type LeanApplicant = {
  _id: LeanObjectId;
  teamId: LeanObjectId;
  applicantId: {
    _id: LeanObjectId;
    uid: string;
  };
  role: string;
  rating: number;
  description: string;
  status: string;
};

type ApplicantForResponse = {
  applicationId: string;
  applicant: {
    _id: string;
    uid: string;
  };
  role: string;
  rating: number;
  description: string;
  status: string;
};

export async function GET(req: Request) {
  const url = new URL(req.url);
  const leaderId = url.searchParams.get('leaderId');

  try {
    await dbConnect();

    if (leaderId) {
      const teams = (await Team.find({ leaderId, status: 'open' })
        .sort({ deadline: 1 })
        .lean()) as unknown as LeanTeam[];

      const applications = (await Application.find({
        teamId: { $in: teams.map((t) => t._id) },
        status: 'pending',
      })
        .populate('applicantId', 'uid name')
        .lean()) as unknown as LeanApplicant[];

      const appsByTeamId = new Map<string, ApplicantForResponse[]>();
      for (const app of applications) {
        const tid = app.teamId.toString();
        const arr = appsByTeamId.get(tid) ?? [];
        arr.push({
          applicationId: app._id.toString(),
          applicant: {
            _id: app.applicantId._id.toString(),
            uid: app.applicantId.uid,
          },
          role: app.role,
          rating: app.rating,
          description: app.description,
          status: app.status,
        });
        appsByTeamId.set(tid, arr);
      }

      return NextResponse.json({
        teams: teams.map((t) => ({
          _id: t._id.toString(),
          hackathonName: t.hackathonName,
          problemStatement: t.problemStatement,
          deadline: t.deadline,
          rolesOpen: t.rolesOpen,
          applicants: appsByTeamId.get(t._id.toString()) ?? [],
        })),
      });
    }

    // Feed: open teams sorted by deadline ascending.
    const teams = (await Team.find({ status: 'open' }).sort({ deadline: 1 }).lean()) as unknown as LeanTeam[];
    return NextResponse.json({
      teams: teams.map((t) => ({
        _id: t._id.toString(),
        hackathonName: t.hackathonName,
        problemStatement: t.problemStatement,
        deadline: t.deadline,
        rolesOpen: t.rolesOpen,
      })),
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load teams.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      leaderId,
      hackathonName,
      problemStatement,
      rolesOpen,
      deadline,
    } = body as {
      leaderId?: string;
      hackathonName?: string;
      problemStatement?: string;
      rolesOpen?: string[];
      deadline?: string | Date;
    };

    if (!leaderId || !hackathonName || !problemStatement || !rolesOpen || rolesOpen.length === 0 || !deadline) {
      return NextResponse.json(
        { error: 'Missing required team fields.' },
        { status: 400 },
      );
    }

    await dbConnect();

    const created = await Team.create({
      leaderId,
      hackathonName,
      problemStatement,
      rolesOpen,
      deadline: new Date(deadline),
      status: 'open',
    });

    return NextResponse.json(
      {
        team: {
          _id: created._id.toString(),
          leaderId: created.leaderId?.toString?.() ?? leaderId,
          hackathonName: created.hackathonName,
          problemStatement: created.problemStatement,
          rolesOpen: created.rolesOpen,
          deadline: created.deadline,
        },
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: 'Failed to create team.' }, { status: 500 });
  }
}

