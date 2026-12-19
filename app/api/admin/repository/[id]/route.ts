import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { adminGuard } from '@/lib/auth'

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const g = await adminGuard()
  if (!g.ok) return g.res
  const res = await prisma.datasetRepository.deleteMany({ where: { id: params.id } })
  if (res.count === 0) return NextResponse.json({ error: 'Dataset tidak ditemukan.' }, { status: 404 })
  return NextResponse.json({ ok: true })
}
