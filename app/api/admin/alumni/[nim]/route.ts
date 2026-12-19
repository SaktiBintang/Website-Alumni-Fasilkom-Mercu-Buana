import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { adminGuard } from '@/lib/auth'
import { PRODI_OPTIONS } from '@/lib/alumni'

const NIM_RE = /^[A-Za-z0-9._-]{3,30}$/
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status })

export async function PATCH(req: Request, { params }: { params: { nim: string } }) {
  const g = await adminGuard()
  if (!g.ok) return g.res
  if (!NIM_RE.test(params.nim)) return bad('NIM tidak valid.')

  const b = await req.json().catch(() => null)
  const nama = String(b?.namaLengkap ?? '').trim()
  if (nama.length < 2 || nama.length > 150) return bad('Nama 2–150 karakter.')

  const edus: { jenjang: string; prodi: string; angkatan: number; tahunLulus: number }[] = []
  const maxYear = new Date().getFullYear() + 1
  for (const e of Array.isArray(b?.educations) ? b.educations : []) {
    const angkatan = parseInt(String(e?.angkatan), 10)
    const tahunLulus = parseInt(String(e?.tahunLulus), 10)
    const prodi = String(e?.prodi ?? '')
    if (!(PRODI_OPTIONS as readonly string[]).includes(prodi)) return bad('Prodi tidak valid.')
    if (!(angkatan >= 1990 && angkatan <= maxYear)) return bad('Angkatan tidak valid.')
    if (!(tahunLulus >= 1990 && tahunLulus <= maxYear) || tahunLulus < angkatan) return bad('Tahun lulus tidak valid.')
    edus.push({ jenjang: String(e.jenjang), prodi, angkatan, tahunLulus })
  }

  const user = await prisma.user.findUnique({ where: { nim: params.nim }, select: { profile: { select: { id: true } } } })
  if (!user?.profile) return bad('Alumni tidak ditemukan.', 404)
  const alumniId = user.profile.id

  await prisma.$transaction([
    prisma.alumniProfile.update({ where: { id: alumniId }, data: { namaLengkap: nama } }),
    // Hanya memperbarui jenjang yang sudah ada; tahunAkademik/semesterLulus (internal) tidak disentuh.
    ...edus.map((e) =>
      prisma.alumniEducation.updateMany({
        where: { alumniId, jenjang: e.jenjang },
        data: { prodi: e.prodi, angkatan: e.angkatan, tahunLulus: e.tahunLulus },
      }),
    ),
  ])
  return NextResponse.json({ ok: true })
}

export async function DELETE(_: Request, { params }: { params: { nim: string } }) {
  const g = await adminGuard()
  if (!g.ok) return g.res
  if (!NIM_RE.test(params.nim)) return bad('NIM tidak valid.')

  const target = await prisma.user.findUnique({ where: { nim: params.nim }, select: { id: true, role: true } })
  if (!target) return bad('Alumni tidak ditemukan.', 404)
  if (target.role === 'ADMIN') return bad('Akun ADMIN tidak dapat dihapus lewat fitur ini.', 403)

  // Cascade: profil, riwayat pendidikan, dan dataset kontribusi akun ini ikut terhapus.
  await prisma.user.delete({ where: { id: target.id } })
  return NextResponse.json({ ok: true })
}
