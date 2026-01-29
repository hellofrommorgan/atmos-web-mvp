export type EnvConfig = {
  DEMO_MODE: boolean;
  MUBERT_BASE_URL: string;
  MUBERT_CUSTOMER_ID: string;
  MUBERT_ACCESS_TOKEN: string;
};

const readEnv = (key: string, fallback: string): string => {
  if (typeof window !== 'undefined') {
    // Client-side: access via Next.js env
    return (process.env as Record<string, string>)[key] ?? fallback;
  }
  // Server-side: access via process.env
  return process.env[key] ?? fallback;
};

const readBoolEnv = (key: string, fallback: boolean): boolean => {
  const value = readEnv(key, fallback.toString());
  return value.toLowerCase() === 'true';
};

export const ENV: EnvConfig = {
  DEMO_MODE: readBoolEnv('DEMO_MODE', true),
  MUBERT_BASE_URL: readEnv('MUBERT_BASE_URL', 'https://music-api.mubert.com/api/v3'),
  MUBERT_CUSTOMER_ID: readEnv('MUBERT_CUSTOMER_ID', ''),
  MUBERT_ACCESS_TOKEN: readEnv('MUBERT_ACCESS_TOKEN', ''),
};

export const isDemoMode = () => ENV.DEMO_MODE;

export const validateMubertConfig = () => {
  if (ENV.DEMO_MODE) return true;
  return !!(ENV.MUBERT_CUSTOMER_ID && ENV.MUBERT_ACCESS_TOKEN);
};