import type { MetadataRoute } from "next";
import { SITE_URL } from "./site-config";
import { sections } from "./sections/sections-data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["/", ...sections.map((desk) => "/sections/" + desk.slug + "/"), "/privacy/", "/terms/"];
  return routes.map((route) => ({ url: new URL(route, SITE_URL).toString() }));
}
