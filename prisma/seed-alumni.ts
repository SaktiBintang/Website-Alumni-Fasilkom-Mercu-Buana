import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import * as XLSX from 'xlsx'
import path from 'path'
import fs from 'fs'

const prisma = new PrismaClient()

const TAHUN_AJARAN = ['2023/2024', '2024/2025', '2025/2026']
const FILE = path.join(process.cwd(), 'data', 'Rekap_Lulusan_TI_SI.xlsx')

function hitungTahunLulus(semester: string): number {
  const m = semester.match(/(\d{4})\s*\/\s*(\d{4})/)
  if (!m) throw new Error(`Format semester tidak valid: "${semester}"`)
  return /^gasal/i.test(semester.trim()) ? parseInt(m[1]) : parseInt(m[2])
}

function jenjangDariProdi(prodi: string): string {
  return /magister/i.test(prodi) ? 'S2' : 'S1'
}

async function main() {
  if (!fs.existsSync(FILE)) throw new Error(`File tidak ditemukan: ${FILE}`)
  const wb = XLSX.readFile(FILE)
  const ws = wb.Sheets['Rekap Lulusan']
  if (!ws) throw new Error('Sheet "Rekap Lulusan" tidak ditemukan')
  const rows = XLSX.utils.sheet_to_json<Record<string, any>>(ws, { defval: '' })

  const filtered = rows.filter((r) =>
    TAHUN_AJARAN.includes(String(r['Lulus Tahun Ajaran']).trim()),
  )
  console.log(`Total baris: ${rows.length}, terfilter (3 tahun ajaran): ${filtered.length}`)

  let ok = 0
  const gagal: string[] = []

  for (const r of filtered) {
    try {
      const nim = String(r['NIM']).replace(/\.0$/, '').trim()
      const nama = String(r['NAMA']).trim()
      const tgl = String(r['Tanggal Lahir (ddmmyyyy)']).replace(/\.0$/, '').padStart(8, '0')
      const tahunAkademik = String(r['Lulus Tahun Ajaran']).trim()
      const semesterLulus = String(r['Semester Lulus']).trim()
      const prodi = String(r['Program Studi']).trim()
      const angkatan = 2000 + parseInt(nim.substring(3, 5))
      const tahunLulus = hitungTahunLulus(semesterLulus)
      const jenjang = jenjangDariProdi(prodi)
      if (!nim || !nama || Number.isNaN(angkatan)) throw new Error('data tidak lengkap')

      const existing = await prisma.user.findUnique({ where: { nim } })
      // Jangan timpa password jika alumni sudah menggantinya
      const passwordHash = existing ? existing.passwordHash : await bcrypt.hash(tgl, 10)

      const user = await prisma.user.upsert({
        where: { nim },
        update: {},
        create: { nim, passwordHash, role: 'ALUMNI', isDefaultPassword: true },
      })
      const profile = await prisma.alumniProfile.upsert({
        where: { userId: user.id },
        update: { namaLengkap: nama },
        create: { userId: user.id, namaLengkap: nama },
      })
      await prisma.alumniEducation.upsert({
        where: { alumniId_jenjang: { alumniId: profile.id, jenjang } },
        update: { prodi, angkatan, tahunLulus, tahunAkademik, semesterLulus },
        create: { alumniId: profile.id, jenjang, prodi, angkatan, tahunLulus, tahunAkademik, semesterLulus },
      })
      ok++
    } catch (e) {
      gagal.push(`${r['NIM']}: ${(e as Error).message}`)
    }
  }
  console.log(`Berhasil: ${ok}, gagal: ${gagal.length}`)
  gagal.forEach((g) => console.log(' -', g))
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
