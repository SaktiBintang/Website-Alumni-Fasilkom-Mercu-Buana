import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/session";
import EditForm from "./EditForm";

export const dynamic = "force-dynamic";

export default async function EditProfilPage() {
  const uid = await getSessionUserId();
  if (!uid) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: uid },
    include: { profile: { include: { educations: { orderBy: { jenjang: "asc" } } } } },
  });
  if (!user || !user.profile) redirect("/login");
  const p = user.profile;

  return (
    <EditForm
      isDefaultPassword={user.isDefaultPassword}
      locked={{
        nim: user.nim,
        namaLengkap: p.namaLengkap,
        educations: p.educations.map((e) => ({
          jenjang: e.jenjang,
          prodi: e.prodi,
          angkatan: e.angkatan,
          tahunLulus: e.tahunLulus,
        })),
      }}
      initial={{
        profesi: p.profesi ?? "",
        jabatan: p.jabatan ?? "",
        institusi: p.institusi ?? "",
        domainPekerjaan: p.domainPekerjaan ?? "",
        linkedinUrl: p.linkedinUrl ?? "",
        bio: p.bio ?? "",
        fotoUrl: p.fotoUrl ?? "",
      }}
    />
  );
}
