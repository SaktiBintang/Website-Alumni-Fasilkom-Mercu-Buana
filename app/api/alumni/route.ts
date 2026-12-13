import { NextResponse } from 'next/server'
import { queryAlumni, parseIntParam } from '@/lib/alumni'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams
  const data = await queryAlumni({
    q: sp.get('q') ?? undefined,
    prodi: sp.get('prodi') ?? undefined,
    angkatan: parseIntParam(sp.get('angkatan')),
    tahunLulus: parseIntParam(sp.get('tahunLulus')),
    page: parseIntParam(sp.get('page')),
    pageSize: parseIntParam(sp.get('pageSize')),
  })
  return NextResponse.json(data)
}