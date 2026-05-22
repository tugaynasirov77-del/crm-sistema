import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

export async function POST(req: NextRequest) {
  const fd = await req.formData();
  const callId = fd.get('callId') as string;
  const outcome = fd.get('outcome') as 'CLOSED' | 'CALLBACK' | 'REFUSED' | 'NO_ANSWER';
  const durationSec = Number(fd.get('durationSec') || 0);
  const notes = (fd.get('notes') as string) || null;
  const callbackAtRaw = fd.get('callbackAt') as string | null;
  const recording = fd.get('recording') as File | null;

  let recordingUrl: string | null = null;
  if (recording && recording.size > 0) {
    await mkdir(UPLOAD_DIR, { recursive: true });
    const filename = `${callId}.webm`;
    await writeFile(path.join(UPLOAD_DIR, filename), Buffer.from(await recording.arrayBuffer()));
    recordingUrl = `/api/recordings/${filename}`;
  }

  const call = await prisma.call.update({
    where: { id: callId },
    data: {
      outcome, durationSec, notes, recordingUrl,
      callbackAt: callbackAtRaw ? new Date(callbackAtRaw) : null,
      endedAt: new Date(),
    },
  });

  const statusMap = { CLOSED: 'CLOSED', REFUSED: 'REFUSED', CALLBACK: 'IN_WORK', NO_ANSWER: 'IN_WORK' } as const;
  await prisma.salon.update({ where: { id: call.salonId }, data: { status: statusMap[outcome] } });

  return NextResponse.json({ ok: true });
}
