export type Lingua = 'pt' | 'en';
export type Par = readonly string[]; // [português, inglês]

/** Os dois idiomas ficam lado a lado no componente: t('Olá', 'Hello'). Um par vindo de JSON também serve: t(par). */
export function idioma(locale: string | undefined) {
  const lang: Lingua = locale === 'en' ? 'en' : 'pt', pt = lang === 'pt';
  const t = (a: string | Par, b?: string): string => typeof a === 'string' ? (pt ? a : b ?? a) : (pt ? a[0] : a[1]) ?? '';
  return { t, pt, lang };
}
