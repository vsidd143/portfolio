export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    return raw.replace(/\/+$/, '');
  }
  return 'http://localhost:3000';
}

export function isProductionUrlConfigured(): boolean {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  return Boolean(raw && !raw.includes('localhost') && !raw.includes('127.0.0.1'));
}
