import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'

export const PRODI_OPTIONS = ['Teknik Informatika', 'Sistem Informasi', 'Magister Sains Data'] as const

export type AlumniFilters = {
  q?: string
  prodi?: string
  angkatan?: number
  tahunLulus?: number
  page?: number
  pageSize?: number
}

// Hanya field publik; tahunAkademik & semesterLulus sengaja tidak di-select.
const cardSelect = {
  namaLengkap: true,
  fotoUrl: true,
  profesi: true,
  jabatan: true,
  institusi: true,
  user: { select: { nim: true } },
  educations: {
    select: { jenjang: true, prodi: true, angkatan: true, tahunLulus: true },
    orderBy: { jenjang: 'asc' as const },
  },
} satisfies Prisma.AlumniProfileSelect

export type AlumniCard = {
  nim: string
  namaLengkap: string
  fotoUrl: string | null
  profesi: string | null
  jabatan: string | null
  institusi: string | null
  educations: { jenjang: string; prodi: string; angkatan: number; tahunLulus: number }[]
}

export async function queryAlumni(f: AlumniFilters) {
  const pageSize = Math.min(Math.max(f.pageSize ?? 12, 1), 48)
  const q = f.q?.trim()

  const eduWhere: Prisma.AlumniEducationWhereInput = {}
  if (f.prodi && (PRODI_OPTIONS as readonly string[]).includes(f.prodi)) eduWhere.prodi = f.prodi
  if (f.angkatan) eduWhere.angkatan = f.angkatan
  if (f.tahunLulus) eduWhere.tahunLulus = f.tahunLulus

  const where: Prisma.AlumniProfileWhereInput = {}
  if (Object.keys(eduWhere).length) where.educations = { some: eduWhere }
  if (q) {
    where.OR = [
      { namaLengkap: { contains: q, mode: 'insensitive' } },
      { profesi: { contains: q, mode: 'insensitive' } },
      { institusi: { contains: q, mode: 'insensitive' } },
    ]
  }

  const total = await prisma.alumniProfile.count({ where })
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(Math.max(f.page ?? 1, 1), totalPages)

  const rows = await prisma.alumniProfile.findMany({
    where,
    select: cardSelect,
    orderBy: [{ namaLengkap: 'asc' }, { id: 'asc' }],
    skip: (page - 1) * pageSize,
    take: pageSize,
  })

  const items: AlumniCard[] = rows.map(({ user, ...r }) => ({ ...r, nim: user.nim }))
  return { items, total, page, pageSize, totalPages }
}

export async function getFilterOptions() {
  const [ang, thn] = await Promise.all([
    prisma.alumniEducation.findMany({ distinct: ['angkatan'], select: { angkatan: true }, orderBy: { angkatan: 'desc' } }),
    prisma.alumniEducation.findMany({ distinct: ['tahunLulus'], select: { tahunLulus: true }, orderBy: { tahunLulus: 'desc' } }),
  ])
  return { angkatan: ang.map((a) => a.angkatan), tahunLulus: thn.map((t) => t.tahunLulus) }
}

export async function getAlumniByNim(nim: string) {
  const u = await prisma.user.findUnique({
    where: { nim },
    select: {
      nim: true,
      profile: {
        select: {
          namaLengkap: true,
          fotoUrl: true,
          linkedinUrl: true,
          profesi: true,
          jabatan: true,
          institusi: true,
          domainPekerjaan: true,
          bio: true,
          educations: {
            select: { jenjang: true, prodi: true, angkatan: true, tahunLulus: true },
            orderBy: { jenjang: 'asc' },
          },
        },
      },
    },
  })
  if (!u?.profile) return null
  return { nim: u.nim, ...u.profile }
}

export function parseIntParam(v: string | null | undefined): number | undefined {
  const n = parseInt(v ?? '', 10)
  return Number.isFinite(n) ? n : undefined
}
