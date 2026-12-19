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
  const where: Prisma.DatasetRepositoryWhereInput = q
    ? { OR: [{ judul: { contains: q, mode: 'insensitive' } }, { deskripsi: { contains: q, mode: 'insensitive' } }] }
    : {}

  const total = await prisma.datasetRepository.count({ where })
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const page = Math.min(Math.max(parseIntParam(sp.get('page')) ?? 1, 1), totalPages)

  const rows = await prisma.datasetRepository.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: {
      id: true,
      judul: true,
      kategoriBidang: true,
      tahun: true,
      driveUrl: true,
      createdAt: true,
      kontributor: { select: { nim: true, profile: { select: { namaLengkap: true } } } },
    },
  })

  return NextResponse.json({
    items: rows.map((r) => ({
      id: r.id,
      judul: r.judul,
      kategoriBidang: r.kategoriBidang,
      tahun: r.tahun,
      driveUrl: r.driveUrl,
      createdAt: r.createdAt.toISOString(),
      kontributor: r.kontributor.profile?.namaLengkap ?? r.kontributor.nim,
    })),
    total,
    page,
    totalPages,
  })
}
