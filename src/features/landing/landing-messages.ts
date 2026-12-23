/**
 * Tipo espejo del namespace "landing" de messages/{es,en}.json.
 * El landing es un Server Component: en este repo next-intl no tiene config
 * de servidor (todo useTranslations es client vía NextIntlClientProvider),
 * así que los textos se resuelven en src/app/page.tsx con getMessages(locale)
 * y se pasan por props — conservando el prerender/SEO del landing.
 */
export type LandingMessages = {
  nav: {
    primary: string;
    brand: string;
    product: string;
    features: string;
    whatNew: string;
    docs: string;
    access: string;
    langAria: string;
    openMenu: string;
    closeMenu: string;
    switchToEn: string;
    switchToEs: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    stats: { label: string; value: string }[];
    mockCaption: string;
  };
  features: {
    heading: string;
    subheading: string;
    items: { title: string; body: string }[];
  };
  whatNew: {
    heading: string;
    items: { title: string; body: string }[];
  };
  footer: {
    brand: string;
    tagline: string;
    docs: string;
    mitre: string;
    legal: string;
    contact: string;
    rights: string;
  };
};
