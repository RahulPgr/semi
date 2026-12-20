export const venueImages = {
  Cricket:
    "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&h=800&q=82",
  Football:
    "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1200&h=800&q=82",
  Pickleball:
    "https://images.pexels.com/photos/32975182/pexels-photo-32975182/free-photo-of-woman-playing-pickleball-in-indoor-court.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
  Badminton:
    "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1200&h=800&q=82",
  Kabaddi:
    "https://images.pexels.com/photos/10347115/pexels-photo-10347115.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
  Arena:
    "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&h=800&q=82",
};

export const venueGalleries = {
  Cricket: [
    venueImages.Cricket,
    "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&h=800&q=82",
  ],
  Football: [
    venueImages.Football,
    "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&h=800&q=82",
  ],
  Pickleball: [
    venueImages.Pickleball,
    "https://images.pexels.com/photos/15390858/pexels-photo-15390858/free-photo-of-a-pickleball-court.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
  ],
  Badminton: [
    venueImages.Badminton,
    "https://images.pexels.com/photos/8007093/pexels-photo-8007093.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
  ],
  Kabaddi: [
    venueImages.Kabaddi,
    "https://images.pexels.com/photos/747835/pexels-photo-747835.jpeg?auto=compress&cs=tinysrgb&w=1200&h=800&fit=crop",
  ],
};

// Backwards-compatible name used by older components.
export const defaultVenueSVGs = venueImages;

export const defaultAvatars = [
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=240&h=240&q=82",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&h=240&q=82",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&h=240&q=82",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&h=240&q=82",
];

const fallbackPalettes = {
  Cricket: ["#0b3b5f", "#0ea5e9", "CRICKET"],
  Football: ["#052e24", "#10b981", "FOOTBALL"],
  Pickleball: ["#172554", "#38bdf8", "PICKLEBALL"],
  Badminton: ["#12332b", "#2dd4bf", "BADMINTON"],
  Kabaddi: ["#431407", "#fb923c", "KABADDI"],
  Arena: ["#111827", "#6366f1", "QUICKCOURT"],
};

export function fallbackImage(sport = "Arena") {
  const [background, accent, label] =
    fallbackPalettes[sport] || fallbackPalettes.Arena;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${background}"/><stop offset="1" stop-color="#070b14"/></linearGradient></defs>
    <rect width="1200" height="800" fill="url(#g)"/>
    <rect x="90" y="90" width="1020" height="620" rx="36" fill="none" stroke="${accent}" stroke-width="8" opacity="0.9"/>
    <line x1="600" y1="90" x2="600" y2="710" stroke="#ffffff" stroke-width="6" opacity="0.75"/>
    <circle cx="600" cy="400" r="118" fill="none" stroke="#ffffff" stroke-width="6" opacity="0.75"/>
    <circle cx="600" cy="400" r="14" fill="${accent}"/>
    <text x="600" y="382" font-family="Arial, sans-serif" font-size="58" font-weight="800" letter-spacing="8" fill="#ffffff" text-anchor="middle">${label}</text>
    <text x="600" y="448" font-family="Arial, sans-serif" font-size="28" letter-spacing="4" fill="#dbeafe" text-anchor="middle">QUICKCOURT ARENA</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function avatarFallback(name = "QuickCourt player") {
  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "QC";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#059669"/></linearGradient></defs>
    <rect width="240" height="240" rx="120" fill="url(#g)"/>
    <text x="120" y="142" font-family="Arial, sans-serif" font-size="76" font-weight="800" fill="#ffffff" text-anchor="middle">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function handleImageError(event, sport = "Arena") {
  const image = event.currentTarget;
  if (image.dataset.fallbackApplied === "true") return;
  image.dataset.fallbackApplied = "true";
  image.src = fallbackImage(sport);
}
