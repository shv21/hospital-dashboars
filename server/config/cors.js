export function getAllowedOrigins() {
  const defaults = ['https://hosdash.vercel.app', 'http://localhost:5173', 'http://localhost:4173'];
  const configured = (process.env.CLIENT_URL || '')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  return [...new Set([...defaults, ...configured])];
}

