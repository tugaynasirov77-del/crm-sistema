import { NextRequest, NextResponse } from 'next/server';
import Papa from 'papaparse';
import { prisma } from '@/lib/db';

export async function POST(req: NextRequest) {
  const fd = await req.formData();
  const file = fd.get('file') as File | null;
  if (!file) return NextResponse.json({ error: 'no file' }, { status: 400 });
  const text = await file.text();
  const parsed = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true });

  let imported = 0, skipped = 0;
  for (const row of parsed.data) {
    if (!row.name || !row.phone) { skipped++; continue; }
    try {
      await prisma.salon.create({
        data: {
          name: row.name.trim(),
          phone: row.phone.trim(),
          address: row.address || null,
          city: row.city || null,
          rating: row.rating ? parseFloat(row.rating) : null,
          mastersCount: row.mastersCount ? parseInt(row.mastersCount) : null,
          category: row.category || null,
          source: 'csv',
        },
      });
      imported++;
    } catch { skipped++; }
  }
  return NextResponse.json({ imported, skipped });
}
