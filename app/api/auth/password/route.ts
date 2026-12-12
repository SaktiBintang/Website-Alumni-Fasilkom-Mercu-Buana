import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { getSessionUserId } from '@/lib/session'

export async function POST(req: Request) {
  const uid = await getSessionUserId()
  if (!uid) return NextResponse.json({ error: 'Belum login.' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const current = String(body?.currentPassword ?? '')
  const next = String(body?.newPassword ?? '')

  if (next.length < 8 || next.length > 72) {
    return NextResponse.json({ error: 'Password baru harus 8–72 karakter.' }, { status: 400 })
  }
  const user = await prisma.user.findUnique({ where: { id: uid } })
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) {
    return NextResponse.json({ error: 'Password saat ini salah.' }, { status: 400 })
  }
  if (current === next) {
    return NextResponse.json({ error: 'Password baru harus berbeda dari password saat ini.' }, { status: 400 })
  }

  await prisma.user.update({
    where: { id: uid },
    data: { passwordHash: await bcrypt.hash(next, 10), isDefaultPassword: false },
  })
  return NextResponse.json({ ok: true })
}
