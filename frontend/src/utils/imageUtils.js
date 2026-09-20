// Helper utility providing zero-dependency inline SVG Data URIs for Cricket, Football, Pickleball, Badminton, and Kabaddi sports venues & avatars

const encodeSVG = (svgString) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString.trim())}`;

export const defaultVenueSVGs = {
  Cricket: encodeSVG(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#0f172a"/><rect x="40" y="40" width="720" height="420" fill="#0284c7" rx="20"/><rect x="300" y="80" width="200" height="340" fill="#eab308" rx="8"/><rect x="390" y="100" width="20" height="40" fill="#ffffff"/><text x="400" y="250" font-family="sans-serif" font-size="32" font-weight="bold" fill="#ffffff" text-anchor="middle">CRICKET BOX &amp; NETS</text></svg>`,
  ),

  Football: encodeSVG(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#090d16"/><rect x="40" y="40" width="720" height="420" fill="#047857" rx="20"/><rect x="60" y="60" width="680" height="380" fill="none" stroke="#ffffff" stroke-width="4"/><line x1="400" y1="60" x2="400" y2="440" stroke="#ffffff" stroke-width="4"/><circle cx="400" cy="250" r="60" fill="none" stroke="#ffffff" stroke-width="4"/><circle cx="400" cy="250" r="6" fill="#ffffff"/><text x="400" y="220" font-family="sans-serif" font-size="32" font-weight="bold" fill="#ffffff" text-anchor="middle">FOOTBALL TURF PITCH</text></svg>`,
  ),

  Pickleball: encodeSVG(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#0f172a"/><rect x="40" y="40" width="720" height="420" fill="#0891b2" rx="20"/><rect x="100" y="80" width="600" height="340" fill="#06b6d4" rx="10"/><rect x="100" y="80" width="600" height="340" fill="none" stroke="#ffffff" stroke-width="4"/><line x1="400" y1="80" x2="400" y2="420" stroke="#f59e0b" stroke-width="8"/><rect x="300" y="80" width="200" height="340" fill="rgba(255,255,255,0.15)"/><text x="400" y="250" font-family="sans-serif" font-size="32" font-weight="bold" fill="#ffffff" text-anchor="middle">PICKLEBALL PRO COURT</text></svg>`,
  ),

  Badminton: encodeSVG(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#0f172a"/><rect x="50" y="50" width="700" height="400" fill="#064e3b" rx="20"/><rect x="70" y="70" width="660" height="360" fill="none" stroke="#34d399" stroke-width="4"/><line x1="400" y1="70" x2="400" y2="430" stroke="#34d399" stroke-width="6"/><line x1="70" y1="250" x2="730" y2="250" stroke="#34d399" stroke-width="2"/><text x="400" y="240" font-family="sans-serif" font-size="32" font-weight="bold" fill="#ffffff" text-anchor="middle">BADMINTON COURT</text></svg>`,
  ),

  Kabaddi: encodeSVG(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#0f172a"/><rect x="40" y="40" width="720" height="420" fill="#ea580c" rx="20"/><rect x="70" y="70" width="660" height="360" fill="none" stroke="#fef08a" stroke-width="5"/><line x1="400" y1="70" x2="400" y2="430" stroke="#ffffff" stroke-width="8"/><line x1="260" y1="70" x2="260" y2="430" stroke="#fef08a" stroke-width="3" stroke-dasharray="6,6"/><line x1="540" y1="70" x2="540" y2="430" stroke="#fef08a" stroke-width="3" stroke-dasharray="6,6"/><text x="400" y="240" font-family="sans-serif" font-size="32" font-weight="bold" fill="#ffffff" text-anchor="middle">KABADDI MAT ARENA</text></svg>`,
  ),
};

export const defaultAvatars = [
  encodeSVG(
    `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150"><circle cx="75" cy="75" r="75" fill="#6366f1"/><circle cx="75" cy="55" r="30" fill="#ffffff"/><path d="M25 130 C25 100 50 90 75 90 C100 90 125 100 125 130 Z" fill="#ffffff"/></svg>`,
  ),
  encodeSVG(
    `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150"><circle cx="75" cy="75" r="75" fill="#10b981"/><circle cx="75" cy="55" r="30" fill="#ffffff"/><path d="M25 130 C25 100 50 90 75 90 C100 90 125 100 125 130 Z" fill="#ffffff"/></svg>`,
  ),
  encodeSVG(
    `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150"><circle cx="75" cy="75" r="75" fill="#06b6d4"/><circle cx="75" cy="55" r="30" fill="#ffffff"/><path d="M25 130 C25 100 50 90 75 90 C100 90 125 100 125 130 Z" fill="#ffffff"/></svg>`,
  ),
  encodeSVG(
    `<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" viewBox="0 0 150 150"><circle cx="75" cy="75" r="75" fill="#ea580c"/><circle cx="75" cy="55" r="30" fill="#ffffff"/><path d="M25 130 C25 100 50 90 75 90 C100 90 125 100 125 130 Z" fill="#ffffff"/></svg>`,
  ),
];

export const handleImageError = (e, sportCategory = "Badminton") => {
  e.target.onerror = null;
  const categoryStr = (sportCategory || "").toString().toLowerCase();
  const key =
    Object.keys(defaultVenueSVGs).find(
      (k) =>
        categoryStr.includes(k.toLowerCase()) ||
        k.toLowerCase().includes(categoryStr),
    ) || "Badminton";
  e.target.src = defaultVenueSVGs[key];
};
