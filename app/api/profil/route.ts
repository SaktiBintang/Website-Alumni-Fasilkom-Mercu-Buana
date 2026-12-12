import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionUserId } from '@/lib/session'
import { isDomain, isProfesi } from '@/lib/taxonomy'

const clean = (v: unknown, max: number) => {
  const s = typeof v === 'string' ? v.trim() : ''
  return s ? s.slice(0, max) : null
}

export async function PUT(req: Request) {
  const uid = await getSessionUserId()
  if (!uid) return NextResponse.json({ error: 'Belum login.' }, { status: 401 })

  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Body tidak valid.' }, { status: 400 })

  const linkedinUrl = clean(body.linkedinUrl, 300)
  if (linkedinUrl && !/^https?:\/\/([\w-]+\.)?linkedin\.com\//i.test(linkedinUrl)) {
    return NextResponse.json({ error: 'URL LinkedIn tidak valid.' }, { status: 400 })
  }
  const domainPekerjaan = clean(body.domainPekerjaan, 100)
  if (domainPekerjaan && !isDomain(domainPekerjaan)) {
    return NextResponse.json({ error: 'Domain pekerjaan tidak valid.' }, { status: 400 })
  }
  const profesi = clean(body.profesi, 100)
  if (profesi && !isProfesi(profesi)) {
    return NextResponse.json({ error: 'Profesi tidak valid. Pilih dari daftar.' }, { status: 400 })
  }

  // Hanya field yang boleh diedit; namaLengkap & data pendidikan terkunci.
  const profile = await prisma.alumniProfile.update({
    where: { userId: uid },
    data: {
      profesi,
      jabatan: clean(body.jabatan, 100),
      institusi: clean(body.institusi, 150),
      domainPekerjaan,
      linkedinUrl,
      bio: clean(body.bio, 1000),
    },
  })
  return NextResponse.json({ ok: true, updatedAt: profile.updatedAt })
}
