/**
 * Membuat / memperbarui satu akun ADMIN.
 *
 * Pemakaian (PowerShell):
 *   $env:ADMIN_NIM="admin"; npm run db:seed-admin
 *   (password akan ditanyakan secara tersembunyi; atau set $env:ADMIN_PASSWORD sementara)
 *
 * Password TIDAK disimpan di kode/.env. Hanya hash bcrypt yang masuk database.
 */
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import readline from 'readline'

const prisma = new PrismaClient()

function askHidden(prompt: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true })
    const out = rl as unknown as { _writeToOutput: (s: string) => void }
    let muted = false
    out._writeToOutput = (s: string) => {
      if (!muted) process.stdout.write(s)
    }
    rl.question(prompt, (answer) => {
      rl.close()
      process.stdout.write('\n')
      resolve(answer)
    })
    muted = true
  })
}

async function main() {
  const nim = (process.env.ADMIN_NIM ?? '').trim()
  if (!/^[A-Za-z0-9._-]{3,30}$/.test(nim)) {
    throw new Error('Set ADMIN_NIM (3–30 karakter huruf/angka/._-), mis. "admin".')
  }

  const password = process.env.ADMIN_PASSWORD ?? (await askHidden('Password admin (min. 12 karakter): '))
  if (password.length < 12 || password.length > 72) throw new Error('Password harus 12–72 karakter.')
  if (!process.env.ADMIN_PASSWORD) {
    const again = await askHidden('Ulangi password: ')
    if (again !== password) throw new Error('Konfirmasi password tidak cocok.')
  }

  const existing = await prisma.user.findUnique({ where: { nim } })
  if (existing && existing.role !== 'ADMIN') {
    throw new Error(`NIM "${nim}" sudah dipakai akun alumni. Pilih ADMIN_NIM lain agar akun alumni tidak terambil alih.`)
  }

  const passwordHash = await bcrypt.hash(password, 12)
  await prisma.user.upsert({
    where: { nim },
    update: { passwordHash, isDefaultPassword: false },
    create: { nim, passwordHash, role: 'ADMIN', isDefaultPassword: false },
  })
  console.log(`Akun ADMIN "${nim}" ${existing ? 'diperbarui' : 'dibuat'}. Login di /login.`)
}

main()
  .catch((e) => {
    console.error('Gagal:', (e as Error).message)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
