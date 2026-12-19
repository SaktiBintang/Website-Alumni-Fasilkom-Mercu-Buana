import { NextResponse } from 'next/server'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { adminGuard } from '@/lib/auth'
import { parseIntParam } from '@/lib/alumni'

export const dynamic = 'force-dynamic'
const PAGE_SIZE = 15

export async function GET(req: Request) {
  const g = await adminGuard()
  if (!g.ok) return g.res

  const sp = new URL(req.url).searchParams
  const q = sp.get('q')?.trim()
  const where: Prisma.AlumniProfileWhereInput = q
    ? { OR: [{ namaLengkap: { contains: q, mode: 'insensitive' } }, { user: { nim: { contains: q } } }] }
    : {}

  const total = await prisma.alumniProfile.count({ where })
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const page = Math.min(Math.max(parseIntParam(sp.get('page')) ?? 1, 1), totalPages)

  const rows = await prisma.alumniProfile.findMany({
    where,
    orderBy: [{ namaLengkap: 'asc' }, { id: 'asc' }],
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: {
      namaLengkap: true,
      user: { select: { nim: true } },
      educations: { select: { jenjang: true, prodi: true, angkatan: true, tahunLulus: true }, orderBy: { jenjang: 'asc' } },
    },
  })

  return NextResponse.json({
    items: rows.map((r) => ({ nim: r.user.nim, namaLengkap: r.namaLengkap, educations: r.educations })),
    total,
    page,
    totalPages,
  })
}
