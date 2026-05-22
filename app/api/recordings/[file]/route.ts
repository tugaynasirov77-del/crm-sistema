import { NextRequest } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';

export async function GET(_: NextRequest, { params }: { params: { file: string } }) {
  if (!/^[a-zA-Z0-9_-]+\.webm$/.test(params.file)) return new Response('not found', { status: 404 });
  try {
    const buf = await readFile(path.join(process.cwd(), 'uploads', params.file));
    return new Response(buf, { headers: { 'content-type': 'audio/webm' } });
  } catch { return new Response('not found', { status: 404 }); }
}
