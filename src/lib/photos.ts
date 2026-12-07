/**
 * Photos supplied by the council (Google Drive "ДЭМЖИХ ХЭЛБЭР-ДЭД", Dec 2026).
 * EXIF/GPS metadata is stripped at build time (scripts/build-photos.py).
 * Captions describe only what is visible; no names are attached.
 * NOTE: these images show minors. Publication relies on the council's
 * guardian consent for its own event photography; see docs/safeguarding.md.
 */
export type Photo = { src: string; w: number; h: number; alt: string; framed?: boolean };

export const PHOTOS = {
  hearts: { src: "/photos/dsc-0440.webp", w: 2000, h: 1328, alt: "Хүүхдийн зөвлөлийн гишүүд гараараа зүрх дүрсэлж зогсож буй нь" },
  assembly: { src: "/photos/dsc-0358.webp", w: 2000, h: 1328, alt: "Хүүхдийн зөвлөлийн гишүүдийн хамтын зураг, тайзны өмнө" },
  team: { src: "/photos/dsc-0417.webp", w: 2000, h: 1328, alt: "Хүүхдийн зөвлөлийн гишүүд тайзан дээр хамтдаа" },
  leaders: { src: "/photos/dsc-0425.webp", w: 2000, h: 1328, alt: "Зөвлөлийн гишүүд дэлгэцийн өмнө зогсож буй нь" },
  boys: { src: "/photos/dsc-0436.webp", w: 2000, h: 1328, alt: "Зөвлөлийн гишүүд тайзан дээр инээмсэглэн зогсож буй нь" },
  camp: { src: "/photos/fb-146.webp", w: 2000, h: 1500, alt: "Үндэсний майхант цуглаан 2026 дээр зөвлөлийн туг барьсан гишүүд", framed: true },
  posters: { src: "/photos/fb-178.webp", w: 2000, h: 1500, alt: "Гишүүд өөрсдийн бүтээсэн самбартай", framed: true },
  ceremony: { src: "/photos/fb-217.webp", w: 940, h: 788, alt: "Арга хэмжээний нээлтийн үг хэлж буй нь", framed: true },
  hall: { src: "/photos/fb-254.webp", w: 2000, h: 1500, alt: "Танхимд эгнэн зогссон оролцогчид", framed: true },
  outdoor: { src: "/photos/fb-298.webp", w: 512, h: 640, alt: "Гишүүд гадаа хамтдаа зургаа татуулж буй нь", framed: true },
  dance: { src: "/photos/fb-317.webp", w: 1815, h: 1365, alt: "Тайзан дээрх бүжгийн тоглолт", framed: true },
  crowd: { src: "/photos/fb-349.webp", w: 512, h: 640, alt: "Цуглаанд оролцож буй хүүхдүүд", framed: true },
  awards: { src: "/photos/fb-632.webp", w: 940, h: 788, alt: "Гэрээ, батламж гардуулах үйл ажиллагаа", framed: true },
  uniform: { src: "/photos/fb-634.webp", w: 2000, h: 1500, alt: "Цэнхэр хувцастай гишүүд гадаа эгнэн зогсож буй нь", framed: true },
  booth: { src: "/photos/fb-736.webp", w: 2000, h: 1500, alt: "Гишүүд үзэсгэлэнгийн лангууны өмнө", framed: true },
  peer: { src: "/photos/fb-756.webp", w: 2000, h: 1500, alt: "«Үе тэнгийн манлайлал» арга хэмжээн дээрх гишүүд", framed: true },
  audience: { src: "/photos/fb-974.webp", w: 940, h: 788, alt: "Танхимд суугаа үзэгчид", framed: true },
} as const satisfies Record<string, Photo>;

export const GALLERY: Photo[] = [PHOTOS.hearts, PHOTOS.camp, PHOTOS.dance, PHOTOS.peer, PHOTOS.posters, PHOTOS.uniform, PHOTOS.awards, PHOTOS.booth, PHOTOS.hall, PHOTOS.assembly];
