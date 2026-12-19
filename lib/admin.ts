import { prisma } from '@/lib/prisma'

export async function getAdminOverview() {
  const [totalAlumni, prodi, datasets, profilTerisi] = await Promise.all([
    prisma.alumniProfile.count(),
    prisma.alumniEducation.findMany({ distinct: ['prodi'], select: { prodi: true } }),
    prisma.datasetRepository.count(),
    prisma.alumniProfile.count({
      where: {
        OR: [
          { profesi: { not: null } },
          { jabatan: { not: null } },
          { institusi: { not: null } },
          { domainPekerjaan: { not: null } },
          { linkedinUrl: { not: null } },
          { bio: { not: null } },
          { fotoUrl: { not: null } },
        ],
      },
    }),
  ])
  return { totalAlumni, prodi: prodi.length, datasets, profilTerisi }
}
