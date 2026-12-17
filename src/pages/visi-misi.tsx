import Image from "next/image";
import PortalPage from "@/components/portal/PortalPage";

const missions = [
  "Mengembangkan karakter siswa yang religius, jujur, disiplin, dan bertanggung jawab.",
  "Melaksanakan pembelajaran yang inovatif dan berpusat pada siswa untuk mengembangkan potensi akademik dan non-akademik.",
  "Meningkatkan kompetensi guru dan tenaga kependidikan secara berkelanjutan.",
  "Menciptakan lingkungan sekolah yang aman, nyaman, bersih, dan kondusif untuk belajar.",
  "Menjalin kerja sama yang harmonis dengan orang tua, masyarakat, dan dunia industri.",
];

export default function VisiMisi() {
  return (
    <PortalPage
      category="Profil"
      title="Visi dan misi"
      description="Visi dan misi SMK Negeri 4 Mataram dalam mencetak lulusan yang kompeten, berkarakter, dan berdaya saing."
    >
      <div className="paper">
        <section className="split">
          <div className="stack">
            <h2 className="label">Visi</h2>
            <p className="heading italic">
              Menjadi pusat pendidikan dan pelatihan vokasi yang berbasis
              digital untuk mewujudkan SDM unggul bersaing di era global.
            </p>
          </div>
          <Image
            width={1600}
            height={900}
            src="/images/portal/gedung-sekolah.png"
            alt="Warga sekolah di depan gedung SMKN 4 Mataram"
          />
        </section>
      </div>
      <section className="column">
        <h2 className="label">Misi</h2>
        {missions.map((s, i) => (
          <p className="entry" key={s}>
            <span className="number">0{i + 1}</span>
            <span className="row-title">{s}</span>
          </p>
        ))}
      </section>
    </PortalPage>
  );
}
