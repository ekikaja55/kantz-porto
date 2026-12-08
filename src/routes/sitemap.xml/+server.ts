import { getProjectSlugs } from "#lib/server/projects";
import type { RequestHandler } from "./$types";

const STATIC_ROUTES = ["/"] as const;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const GET: RequestHandler = async ({ url }) => {
  const origin = url.origin;

  let projectPaths: string[] = [];
  try {
    const slugs = await getProjectSlugs();
    projectPaths = slugs.map((p) => `/projects/${encodeURIComponent(p.slug)}`);
  } catch {
    // Jika data proyek gagal dimuat, sitemap tetap valid dengan rute statis saja
  }

  const entries = [...STATIC_ROUTES, ...projectPaths].map(
    (path) =>
      `  <url>\n    <loc>${escapeXml(`${origin}${path}`)}</loc>\n  </url>`,
  );

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    "</urlset>",
  ].join("\n");

  return new Response(xml, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
};
