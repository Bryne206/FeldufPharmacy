import type { Prisma } from "@prisma/client";

// A post is visible on the public site when it is published and inside its date window.
export function livePostWhere(): Prisma.PostWhereInput {
  const now = new Date();
  return {
    published: true,
    AND: [
      { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
      { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
    ],
  };
}

// Only allow internal paths or http(s) links in buttons.
export function safeUrl(url: string | null | undefined) {
  if (!url) return null;
  const u = url.trim();
  if (u.startsWith("/") && !u.startsWith("//")) return u;
  if (/^https?:\/\//i.test(u)) return u;
  return null;
}
