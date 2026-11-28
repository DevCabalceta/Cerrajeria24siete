export interface NavItem {
  label: string;
  /** In-page anchor (`#id`, must match a section id in index.astro) or, off the home page, `/#id`. */
  href: string;
}

/** Primary navigation (desktop bar + mobile menu), in page order. */
export const primaryNav: ReadonlyArray<NavItem> = [
  { label: 'Empresa', href: '#empresa' },
  { label: 'Servicios', href: '#servicios' },
  { label: 'Emergencias', href: '#emergencias' },
  { label: 'Cobertura', href: '#cobertura' },
  { label: 'Galería', href: '#galeria' },
  { label: 'Preguntas', href: '#preguntas' },
];

/** The mobile menu also links to the final contact block. */
export const mobileNav: ReadonlyArray<NavItem> = [...primaryNav, { label: 'Contacto', href: '#contacto' }];

/**
 * Dedicated landing pages (also Google Ads final URLs). Each one is linked from
 * the footer and from the matching home-page section.
 */
export const landingPages = {
  automotriz: { href: '/cerrajeria-automotriz/', label: 'Cerrajería automotriz' },
  cercaDeMi: { href: '/cerrajeria-cerca-de-mi/', label: 'Cerrajería cerca de mí' },
} as const;

/** True on the one-page home, where section anchors resolve in place. */
export function isHomePath(pathname: string): boolean {
  return pathname.replace(/\/+$/, '') === '';
}

/** Home-page anchors work in place on the home page and as `/#id` everywhere else. */
export function navFor(items: ReadonlyArray<NavItem>, onHome: boolean): ReadonlyArray<NavItem> {
  return onHome ? items : items.map((item) => (item.href.startsWith('#') ? { ...item, href: `/${item.href}` } : item));
}
