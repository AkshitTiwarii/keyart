// Common cover formats, in pixels.
export const sizes = [
  { id: 'og', name: 'Link preview', w: 1200, h: 630, note: 'Open Graph and most link cards' },
  { id: 'github', name: 'GitHub social', w: 1280, h: 640, note: 'Repository social preview' },
  { id: 'banner', name: 'README banner', w: 1280, h: 320, note: 'Header image for a README' },
  { id: 'youtube', name: 'YouTube thumbnail', w: 1280, h: 720, note: 'Video thumbnail, 16:9' },
  { id: 'wide', name: 'Wide', w: 1920, h: 1080, note: 'Slides, hero images and wallpapers' },
  { id: 'card', name: 'Card', w: 800, h: 450, note: 'Blog cards and placeholders' },
  { id: 'square', name: 'Square', w: 1080, h: 1080, note: 'Posts, podcasts and album art' },
  { id: 'portrait', name: 'Portrait', w: 1080, h: 1350, note: 'Feed posts, 4:5' },
  { id: 'story', name: 'Story', w: 1080, h: 1920, note: 'Stories, Shorts and Reels' },
  { id: 'book', name: 'Book cover', w: 1200, h: 1800, note: 'E-book and document covers, 2:3' },
  { id: 'xheader', name: 'X header', w: 1500, h: 500, note: 'Profile header on X' },
  { id: 'linkedin', name: 'LinkedIn banner', w: 1584, h: 396, note: 'Profile background' },
  { id: 'devto', name: 'DEV cover', w: 1000, h: 420, note: 'Article cover on DEV' },
  { id: 'notion', name: 'Notion cover', w: 1500, h: 600, note: 'Page cover' },
];
const byId = new Map(sizes.map((s) => [s.id, s]));

export function resolveSize(o) {
  let w = +o.width || 0, h = +o.height || 0;
  if (typeof o.size === 'string') {
    const m = o.size.match(/^(\d{2,5})x(\d{2,5})$/i);
    if (m) { w = +m[1]; h = +m[2]; }
    else if (byId.has(o.size)) { const s = byId.get(o.size); w = w || s.w; h = h || s.h; }
  } else if (Array.isArray(o.size)) { w = +o.size[0]; h = +o.size[1]; }
  if (!w && !h) { w = 1200; h = 630; }
  if (!w) w = Math.round(h * 1.905);
  if (!h) h = Math.round(w / 1.905);
  const clamp = (v) => Math.max(64, Math.min(8192, Math.round(v)));
  return { w: clamp(w), h: clamp(h) };
}
