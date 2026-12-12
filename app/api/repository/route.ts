import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionUserId } from '@/lib/session'
import { BIDANG_DATASET } from '@/lib/taxonomy'
import { isGoogleDriveUrl } from '@/lib/drive'

export async function POST(req: Request) {
  const uid = await getSessionUserId()
  if (!uid) return NextResponse.json({ error: 'Login diperlukan.' }, { status: 401 })

  const b = await req.json().catch(() => null)
  const judul = String(b?.judul ?? '').trim()
  const deskripsi = String(b?.deskripsi ?? '').trim()
  const kategoriBidang = String(b?.kategoriBidang ?? '')
  const tahun = parseInt(String(b?.tahun ?? ''), 10)
  const driveUrl = String(b?.driveUrl ?? '').trim()

  const maxYear = new Date().getFullYear() + 1
  if (judul.length < 5 || judul.length > 150) return bad('Judul 5–150 karakter.')
  if (deskripsi.length < 10 || deskripsi.length > 1000) return bad('Deskripsi 10–1000 karakter.')
  if (!(BIDANG_DATASET as readonly string[]).includes(kategoriBidang)) return bad('Bidang tidak valid.')
  if (!Number.isInteger(tahun) || tahun < 2000 || tahun > maxYear) return bad('Tahun tidak valid.')
  if (!isGoogleDriveUrl(driveUrl)) return bad('Tautan harus berupa https://drive.google.com/... atau https://docs.google.com/...')

  const row = await prisma.datasetRepository.create({
    data: { judul, deskripsi, kategoriBidang, tahun, driveUrl, kontributorId: uid },
    select: { id: true },
  })
  return NextResponse.json({ ok: true, id: row.id }, { status: 201 })
}

function bad(error: string) {
  return NextResponse.json({ error }, { status: 400 })
}
