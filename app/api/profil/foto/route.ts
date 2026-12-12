import { NextResponse } from 'next/server'
import path from 'path'
import fs from 'fs/promises'
import { put, del } from '@vercel/blob'
import { prisma } from '@/lib/prisma'
import { getSessionUserId } from '@/lib/session'

export const runtime = 'nodejs'

const MAX_BYTES = 2 * 1024 * 1024
const LOCAL_PREFIX = '/uploads/avatars/'
const LOCAL_DIR = path.join(process.cwd(), 'public', 'uploads', 'avatars')

// Deteksi tipe berdasarkan magic bytes (bukan percaya Content-Type dari client)
function detectType(b: Buffer): { ext: string; mime: string } | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: 'jpg', mime: 'image/jpeg' }
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return { ext: 'png', mime: 'image/png' }
  if (b.length > 12 && b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP')
    return { ext: 'webp', mime: 'image/webp' }
  return null
}

async function removeOld(url: string | null) {
  if (!url) return
  try {
    if (url.startsWith(LOCAL_PREFIX)) {
      const name = path.basename(url)
      await fs.unlink(path.join(LOCAL_DIR, name))
    } else if (process.env.BLOB_READ_WRITE_TOKEN && url.includes('blob.vercel-storage.com')) {
      await del(url)
    }
  } catch {
    /* file lama sudah tidak ada: abaikan */
  }
}

export async function POST(req: Request) {
  const uid = await getSessionUserId()
  if (!uid) return NextResponse.json({ error: 'Belum login.' }, { status: 401 })

  const form = await req.formData().catch(() => null)
  const file = form?.get('foto')
  if (!(file instanceof File)) return NextResponse.json({ error: 'File foto tidak ditemukan.' }, { status: 400 })
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'Ukuran foto maksimal 2 MB.' }, { status: 413 })

  const buf = Buffer.from(await file.arrayBuffer())
  const type = detectType(buf)
  if (!type) return NextResponse.json({ error: 'Format harus JPG, PNG, atau WebP.' }, { status: 415 })

  const profile = await prisma.alumniProfile.findUnique({ where: { userId: uid }, select: { fotoUrl: true } })
  if (!profile) return NextResponse.json({ error: 'Profil tidak ditemukan.' }, { status: 404 })

  const filename = `${uid}-${Date.now()}.${type.ext}`
  let url: string
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`avatars/${filename}`, buf, { access: 'public', contentType: type.mime })
    url = blob.url
  } else {
    await fs.mkdir(LOCAL_DIR, { recursive: true })
    await fs.writeFile(path.join(LOCAL_DIR, filename), buf)
    url = LOCAL_PREFIX + filename
  }

  await prisma.alumniProfile.update({ where: { userId: uid }, data: { fotoUrl: url } })
  await removeOld(profile.fotoUrl)
  return NextResponse.json({ ok: true, fotoUrl: url })
}

export async function DELETE() {
  const uid = await getSessionUserId()
  if (!uid) return NextResponse.json({ error: 'Belum login.' }, { status: 401 })
  const profile = await prisma.alumniProfile.findUnique({ where: { userId: uid }, select: { fotoUrl: true } })
  await prisma.alumniProfile.update({ where: { userId: uid }, data: { fotoUrl: null } })
  await removeOld(profile?.fotoUrl ?? null)
  return NextResponse.json({ ok: true })
}
