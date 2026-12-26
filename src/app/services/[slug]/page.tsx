import { redirect } from "next/navigation";

/** Legacy service URLs redirect to the real Module 07-10 centres. */
const MAP: Record<string, string> = {
  travel: "/travel",
  "hajj-umrah": "/hajj-umrah",
  business: "/business",
  volunteering: "/volunteering",
  exchange: "/volunteering",
};

export function generateStaticParams() {
  return Object.keys(MAP).map((slug) => ({ slug }));
}

export default async function ServiceRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(MAP[slug] ?? "/");
}
