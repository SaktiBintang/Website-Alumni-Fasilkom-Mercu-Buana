import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { SESSION_COOKIE, createSessionToken, sessionCookieOptions } from '@/lib/session'

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const nim = String(body?.nim ?? '').trim()
  // `password` = password aktif (default: tanggal lahir DDMMYYYY); `tanggalLahir` dipertahankan untuk kompatibilitas
  const password = String(body?.password ?? body?.tanggalLahir ?? '')

  if (!nim || !password || password.length > 72) {
    return NextResponse.json({ error: 'NIM dan password wajib diisi.' }, { status: 400 })
  }

  const user = await prisma.user.findUnique({ where: { nim }, include: { profile: { select: { id: true } } } })
  const valid = user ? await bcrypt.compare(password, user.passwordHash) : false
  if (!user || !valid) {
    return NextResponse.json({ error: 'NIM atau password salah.' }, { status: 401 })
  }

  const res = NextResponse.json({ ok: true, isDefaultPassword: user.isDefaultPassword, role: user.role, hasProfile: !!user.profile })
  res.cookies.set(SESSION_COOKIE, createSessionToken(user.id), sessionCookieOptions())
  return res
}
