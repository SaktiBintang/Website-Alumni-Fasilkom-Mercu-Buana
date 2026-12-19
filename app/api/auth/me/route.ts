import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionUserId } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function GET() {
  const uid = await getSessionUserId()
  if (!uid) return NextResponse.json({ user: null })
  const user = await prisma.user.findUnique({
    where: { id: uid },
    select: { nim: true, role: true, profile: { select: { namaLengkap: true, fotoUrl: true } } },
  })
  if (!user) return NextResponse.json({ user: null })
  return NextResponse.json({
    user: { nim: user.nim, role: user.role, nama: user.profile?.namaLengkap ?? user.nim, fotoUrl: user.profile?.fotoUrl ?? null },
  })
}
