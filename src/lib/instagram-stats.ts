/**
 * Kunci unik post Instagram. Post kolaborasi muncul di beberapa akun dengan
 * kode yang sama, walau bentuk URL-nya bisa berbeda (/p/ atau /reel/).
 */
export function postKey(url: string | undefined): string | null {
  return url?.match(/instagram\.com\/(?:[^/]+\/)?(?:p|reel|reels|tv)\/([^/?#]+)/)?.[1] ?? null;
}

/** Gabungkan post yang sama. Brand pertama dipakai, nama brand lain ditambahkan. */
export function mergeSharedPosts<
  T extends { url?: string; brandName: string },
>(posts: T[]): T[] {
  const byKey = new Map<string, T>();
  const out: T[] = [];
  for (const post of posts) {
    const key = postKey(post.url);
    const existing = key ? byKey.get(key) : undefined;
    if (existing) {
      existing.brandName += ` + ${post.brandName}`;
      continue;
    }
    const copy = { ...post };
    if (key) byKey.set(key, copy);
    out.push(copy);
  }
  return out;
}

/** Likes & views dari salinan post yang sama, untuk dikurangkan dari total. */
export function duplicateTotals(
  posts: { url?: string; likes?: number; views?: number }[],
): { likes: number; views: number } {
  const seen = new Set<string>();
  const dup = { likes: 0, views: 0 };
  for (const post of posts) {
    const key = postKey(post.url);
    if (!key) continue;
    if (seen.has(key)) {
      dup.likes += post.likes ?? 0;
      dup.views += post.views ?? 0;
    }
    seen.add(key);
  }
  return dup;
}

/** Umur data sync dalam hari penuh. */
export function daysSinceSync(syncedAt: string): number {
  return Math.floor((Date.now() - new Date(syncedAt).getTime()) / 86_400_000);
}
