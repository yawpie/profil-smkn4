import Image from "next/image";
import PortalPage, { Action } from "@/components/portal/PortalPage";

export default function Kontak() {
  return (
    <PortalPage
      category="Kontak"
      title="Hubungi kami"
      description="Alamat, telepon, email, dan media sosial resmi SMK Negeri 4 Mataram untuk menghubungi sekolah."
    >
      <div className="paper">
        <section className="split">
          <Image
            width={1600}
            height={900}
            src="/images/portal/gedung-sekolah.png"
            className="w-full lg:aspect-[580/370] object-cover"
            alt="Gedung SMKN 4 Mataram"
          />
          <div className="stack">
            <p className="label">Kunjungi sekolah</p>
            <h2>SMK Negeri 4 Mataram</h2>
            <p className="copy">
              Jl. Pendidikan No. 45, Dasan Agung Baru, Selaparang, Kota Mataram,
              Nusa Tenggara Barat 83114
            </p>
            <Action
              href="https://www.google.com/maps/place/SMK+Negeri+4+Mataram/@-8.5807917,116.0875991,17z/data=!3m1!4b1!4m6!3m5!1s0x2cdc0876cb2ae6b:0x38bf9a1f2e27acaa!8m2!3d-8.580797!4d116.090174!16s%2Fg%2F11b6zs68vg?entry=ttu&g_ep=EgoyMDI1MDgyNS4wIKXMDSoASAFQAw%3D%3D"
              tone="gold"
            >
              Lihat di Google Maps
            </Action>
            <div className="entry">
              <Action href="mailto:humassmekamtr@gmail.com">
                humassmekamtr@gmail.com
              </Action>
            </div>
          </div>
        </section>
      </div>
      <section className="split">
        <h2>Media sosial</h2>
        <div className="stack">
          <div className="entry">
            <Action href="https://www.youtube.com/@media.smkn4mtr">
              YouTube @media.smkn4mtr
            </Action>
          </div>
          <div className="entry">
            <Action href="https://www.instagram.com/smkn4mtr">
              Instagram @ smkn4mtr
            </Action>
          </div>
          <div className="entry">
            <Action href="https://www.facebook.com/smkn4mtrm">
              Facebook smkn4mtrm
            </Action>
          </div>
        </div>
      </section>
    </PortalPage>
  );
}
