import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ message: 'Email is required' }, { status: 400 });
    }

    const normEmail = String(email).trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email: normEmail },
      include: { securityAnswers: { include: { question: true }, orderBy: { slot: 'asc' } } },
    });

    if (!user || user.securityAnswers.length === 0) {
      return NextResponse.json(
        { message: 'No registered recovery questions found for this account.' },
        { status: 404 }
      );
    }

    const questions = user.securityAnswers.map((sa) => ({
      slot: sa.slot,
      questionId: sa.questionId,
      text: sa.question?.question ?? 'Security Question',
    }));

    return NextResponse.json({ ok: true, questions });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
