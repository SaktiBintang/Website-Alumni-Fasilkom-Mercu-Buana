import { prisma } from '@/lib/prisma'

export type HomeStat = {
  id: string
  value: number
  label: string
  description: string
  iconName: 'Users' | 'GraduationCap' | 'Globe2' | 'Building2'
}

const joinId = (xs: string[]) =>
  xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} & ${xs[xs.length - 1]}`
const range = (min?: number | null, max?: number | null) =>
  min == null || max == null ? '' : min === max ? `${min}` : `${min}–${max}`

export async function getHomeStats(): Promise<HomeStat[]> {
  const [total, angkatanRows, prodiRows, lulus, institusiRows, kariirTerisi] = await Promise.all([
    prisma.alumniProfile.count(),
    prisma.alumniEducation.findMany({ distinct: ['angkatan'], select: { angkatan: true }, orderBy: { angkatan: 'asc' } }),
    prisma.alumniEducation.findMany({ distinct: ['prodi'], select: { prodi: true }, orderBy: { prodi: 'asc' } }),
    prisma.alumniEducation.aggregate({ _min: { tahunLulus: true }, _max: { tahunLulus: true } }),
    prisma.alumniProfile.findMany({ where: { institusi: { not: null } }, select: { institusi: true } }),
    prisma.alumniProfile.count({
      where: { OR: [{ profesi: { not: null } }, { jabatan: { not: null } }, { institusi: { not: null } }, { domainPekerjaan: { not: null } }] },
    }),
  ])

  const angkatan = angkatanRows.map((a) => a.angkatan)
  const prodi = prodiRows.map((p) => p.prodi)
  const institusi = new Set(institusiRows.map((r) => r.institusi!.trim().toLowerCase()).filter(Boolean))

  const lulusRange = range(lulus._min.tahunLulus, lulus._max.tahunLulus)
  const angkatanRange = range(angkatan[0], angkatan[angkatan.length - 1])

  const stats: HomeStat[] = [
    {
      id: 'alumni-total',
      value: total,
      label: 'Total Alumni Terdata',
      description: `Lulusan ${joinId(prodi) || 'Fasilkom'}${lulusRange ? ` (${lulusRange})` : ''}`,
      iconName: 'Users',
    },
    {
      id: 'angkatan-total',
      value: angkatan.length,
      label: 'Generasi Angkatan',
      description: `Rentang angkatan alumni aktif dalam database${angkatanRange ? ` (${angkatanRange})` : ''}`,
      iconName: 'GraduationCap',
    },
    {
      id: 'prodi-total',
      value: prodi.length,
      label: 'Program Studi',
      description: joinId(prodi) || 'Belum ada data program studi',
      iconName: 'Globe2',
    },
  ]

  // Kartu 4: jujur & dinamis — institusi jika sudah ada, jika belum tampilkan alumni yang melengkapi karier.
  if (institusi.size > 0) {
    stats.push({
      id: 'institusi-total',
      value: institusi.size,
      label: 'Institusi & Perusahaan',
      description: 'Perusahaan & instansi tempat alumni berkarya',
      iconName: 'Building2',
    })
  } else {
    stats.push({
      id: 'karier-terisi',
      value: kariirTerisi,
      label: 'Profil Karier Terisi',
      description:
        kariirTerisi > 0
          ? 'Alumni yang telah melengkapi profil karier (data institusi belum tersedia)'
          : 'Belum ada alumni yang melengkapi profil karier — jadilah yang pertama!',
      iconName: 'Building2',
    })
  }
  return stats
}
