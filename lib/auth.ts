import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionUserId } from '@/lib/session'

export async function getCurrentUser() {
  const uid = await getSessionUserId()
  if (!uid) return null
  // Role selalu dibaca dari database (bukan dari cookie) sehingga perubahan role langsung berlaku.
  return prisma.user.findUnique({ where: { id: uid }, select: { id: true, nim: true, role: true } })
}

type Guard = { ok: true; user: { id: string; nim: string; role: 'ALUMNI' | 'ADMIN' } } | { ok: false; res: NextResponse }

/** Guard untuk API route admin: 401 jika belum login, 403 jika bukan ADMIN. */
export async function adminGuard(): Promise<Guard> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, res: NextResponse.json({ error: 'Belum login.' }, { status: 401 }) }
  if (user.role !== 'ADMIN') return { ok: false, res: NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 }) }
  return { ok: true, user }
}
