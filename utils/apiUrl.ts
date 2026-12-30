export const getApiUrl = (path: string): string => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const envBase = (import.meta as any).env?.VITE_API_BASE_URL?.trim()?.replace(/\/+$/, '');
  if (envBase) return `${envBase}${normalizedPath}`;

  if (typeof window !== 'undefined' && (window as any).Capacitor?.isNativePlatform?.()) {
    return `https://vixo-music.netlify.app${normalizedPath}`;
  }

  return normalizedPath;
};
