/** Datos reales de LNS Sport (§7 del brief, self-contained). */

export const LNS = {
  whatsappNumber: '5491122788753',
  whatsappDisplay: '+54 9 11 2278-8753',
  email: 'indumentaria.LNS@gmail.com',
  tagline: 'Vestimos tu pasión',
  // TODO: reemplazar por asset real del logo cuando esté en la carpeta.
  logoUrl: 'https://lns-sport.com/wp-content/uploads/2019/09/logo.png',
  logoWhiteUrl: 'https://lns-sport.com/wp-content/uploads/2019/09/logo_white.png',
} as const;

export const ADULT_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;
export const KID_SIZES = ['6', '8', '10', '12', '14'] as const;
export const ALL_SIZES = [...KID_SIZES, ...ADULT_SIZES];

export const WHATSAPP_URL = (text: string) =>
  `https://wa.me/${LNS.whatsappNumber}?text=${encodeURIComponent(text)}`;
