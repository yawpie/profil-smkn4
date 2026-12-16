export const SITE_ORIGIN = "https://smkn4mtr.sch.id";
// Set at build time (Dockerfile ARG / deploy-preview.yml). Anything but "preview" is production.
export const IS_PREVIEW = process.env.NEXT_PUBLIC_SITE_ENV === "preview";
