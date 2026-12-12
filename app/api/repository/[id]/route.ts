import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionUserId } from '@/lib/session'

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const uid = await getSessionUserId()
  if (!uid) return NextResponse.json({ error: 'Login diperlukan.' }, { status: 401 })
  const me = await prisma.user.findUnique({ where: { id: uid }, select: { role: true } })
  // Hanya kontributor atau ADMIN yang boleh menghapus
  const res = await prisma.datasetRepository.deleteMany({
    where: me?.role === 'ADMIN' ? { id: params.id } : { id: params.id, kontributorId: uid },
  })
  if (res.count === 0) return NextResponse.json({ error: 'Dataset tidak ditemukan.' }, { status: 404 })
  return NextResponse.json({ ok: true })
}
