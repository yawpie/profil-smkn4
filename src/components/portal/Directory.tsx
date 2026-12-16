import type { GetServerSidePropsContext } from "next";
import type { Staff } from "@/types/Staff";
import type { TeacherApi } from "@/types/Teacher";
import {
  isOutOfRangePage,
  list,
  pageNumber,
  pageRedirect,
  type Listing,
} from "@/utils/portalList";
import PortalPage, { Action } from "./PortalPage";
import Pagination from "./Pagination";
import Photo from "./Photo";

type Person = {
  id: string;
  name: string;
  role: string;
  nip: string | null;
  imageUrl: string | null;
};
type Props = { staff: boolean; name: string; people: Listing<Person> | null };

export const directoryProps =
  (staff: boolean) => async (ctx: GetServerSidePropsContext) => {
    const redirect = pageRedirect(ctx);
    if (redirect) return redirect;
    const page = pageNumber(ctx);
    const name =
      typeof ctx.query.nama === "string" ? ctx.query.nama.trim() : "";
    let people: Props["people"] = null;
    try {
      const listing = await list<Staff | TeacherApi>(
        staff ? "/staffs" : "/teachers",
        page,
        name,
      );
      if (isOutOfRangePage(page, listing)) {
        return { notFound: true as const };
      }
      const { data, page: currentPage, pageSize, total } = listing;
      people = {
        page: currentPage,
        pageSize,
        total,
        data: data.map((p) => ({
          id: "guru_id" in p ? p.guru_id : p.staff_id,
          name: p.name.trim(),
          role: ("mata_pelajaran" in p && p.mata_pelajaran) || p.jabatan,
          nip: "guru_id" in p ? p.nip?.trim() || null : null,
          imageUrl: "guru_id" in p ? p.image_url?.trim() || null : null,
        })),
      };
    } catch {
      ctx.res.statusCode = 503;
    }
    return { props: { people, staff, name } };
  };

export default function Directory({ staff, people, name }: Props) {
  const noun = staff ? "staf" : "guru";
  const path = staff ? "/daftar-staff" : "/daftar-guru";
  return (
    <PortalPage
      category="Profil"
      title={staff ? "Staf sekolah" : "Daftar guru"}
      description={
        staff
          ? "Daftar tenaga kependidikan dan staf SMK Negeri 4 Mataram."
          : "Daftar guru dan tenaga pengajar SMK Negeri 4 Mataram."
      }
    >
      <section className={staff ? "column" : "wide"}>
        {(name || !!people?.total) && (
          <form role="search" action={path} className="flex gap-2 max-w-lg">
            <input
              key={name}
              className="flex-1 min-w-0 p-3 border border-[#d1d9dd]"
              type="search"
              name="nama"
              defaultValue={name}
              aria-label={"Cari nama " + noun}
              placeholder={"Cari nama " + noun}
            />
            <button className="px-5 bg-[#092641] text-white font-bold cursor-pointer">
              Cari
            </button>
          </form>
        )}
        {!people ? (
          <p role="alert">Data gagal dimuat. Silakan muat ulang halaman.</p>
        ) : !people.data.length ? (
          <>
            <p className="label">Direktori</p>
            <h2>
              {name
                ? "Nama tidak ditemukan"
                : people.page > 1
                  ? "Halaman tidak tersedia"
                  : "Data " + noun + " belum tersedia"}
            </h2>
            {name || people.page > 1 ? (
              <Action href={path}>Kembali ke daftar</Action>
            ) : (
              <>
                <p className="copy">
                  Untuk pertanyaan administrasi, silakan hubungi sekolah.
                </p>
                <Action tone="navy" href="/kontak">
                  Hubungi sekolah
                </Action>
              </>
            )}
          </>
        ) : (
          <>
            <p className="label">
              {people.total} {noun}
            </p>
            <ul>
              {people.data.map((p, i) => (
                <li
                  key={p.id}
                  className="flex gap-4 items-center border-t border-[#d1d9dd] py-5"
                >
                  {staff ? (
                    <span className="number">
                      {String(
                        (people.page - 1) * people.pageSize + i + 1,
                      ).padStart(2, "0")}
                    </span>
                  ) : (
                    <span
                      aria-hidden
                      className="paper relative size-[52px] shrink-0 overflow-hidden grid place-items-center text-lg font-bold"
                    >
                      {p.name
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((s) => s[0])
                        .join("")}
                      <Photo src={p.imageUrl} alt="" ratio="absolute inset-0 h-full" />
                    </span>
                  )}
                  <div>
                    <p className="row-title">{p.name}</p>
                    <p className="meta">{p.role}</p>
                    {p.nip && <p className="meta">NIP {p.nip}</p>}
                  </div>
                </li>
              ))}
            </ul>
            <Pagination {...people} />
          </>
        )}
      </section>
    </PortalPage>
  );
}
