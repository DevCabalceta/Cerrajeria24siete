import { business } from './business';

/**
 * Frequently asked questions. Every answer restates facts from the current
 * site (or claims the owner confirmed, see business.claims). No prices,
 * response times or guarantees beyond what the site states.
 */
export interface Faq {
  /** Stable key, used to pick questions for the landing pages. */
  id: string;
  question: string;
  answer: string;
}

const areas = business.coverage.areas.join(', ');

export const faqs: ReadonlyArray<Faq> = [
  {
    id: 'horario',
    question: '¿Atienden emergencias a cualquier hora?',
    answer: `Sí. Trabajamos ${business.availability.long}, también de noche, fines de semana y feriados.`,
  },
  {
    id: 'contacto',
    question: '¿Cuál es la forma más rápida de contactarlos?',
    answer: `Llame al ${business.phone.display} o escríbanos por WhatsApp al mismo número. Si escribe, cuéntenos qué pasó y dónde está: así le ayudamos desde el primer mensaje.`,
  },
  {
    id: 'domicilio',
    question: '¿Van hasta donde estoy?',
    answer: `Sí, el servicio es a domicilio. Cubrimos ${areas}, la ${business.coverage.summary}, en perímetro urbano y rural.`,
  },
  {
    id: 'apertura',
    question: 'Me quedé afuera de mi casa, oficina o local. ¿Qué hacen?',
    answer: 'Hacemos apertura de casas, oficinas y locales. Si además perdió las llaves, podemos cambiar la combinación de la cerradura para que la llave anterior deje de abrir.',
  },
  {
    id: 'carros',
    question: '¿Abren carros de cualquier marca?',
    answer: 'Abrimos todo tipo de autos. También hacemos copias y programación de llaves con chip y mandos para cualquier marca y modelo.',
  },
  {
    id: 'llave-quebrada',
    question: 'Se me quebró la llave dentro del llavín, ¿tiene solución?',
    answer: 'Sí. Extraemos la llave quebrada y confeccionamos una nueva sin necesidad de desarmar el llavín, a domicilio.',
  },
  {
    id: 'caja-fuerte',
    question: '¿Pueden abrir una caja fuerte sin dañarla?',
    answer: 'Abrimos cajas fuertes digitales y mecánicas sin dañarlas, y también las reparamos.',
  },
  {
    id: 'portones',
    question: '¿Reparan portones eléctricos?',
    answer: 'Sí: restauración, reparación y mantenimiento preventivo de portones y motores eléctricos, venta e instalación de motores de cremallera, cadena y pistones, y venta y programación de controles.',
  },
  {
    id: 'precio',
    question: '¿Cuánto cuesta el servicio?',
    answer: 'Depende del trabajo. Cotice sin ningún compromiso por teléfono o WhatsApp; siempre buscamos darle el mejor precio.',
  },
  {
    id: 'garantia',
    question: '¿Ofrecen garantía y comprobante?',
    answer: 'Sí. Damos garantía en mercadería y materiales, y le entregamos un informe del servicio realizado.',
  },
];

/**
 * Questions only shown on the landing pages. Same rule: every answer restates
 * a verified service (data/automotive.ts, data/services.ts) or how to contact us.
 */
const landingFaqs: ReadonlyArray<Faq> = [
  {
    id: 'chip',
    question: '¿Programan llaves con chip y mandos?',
    answer: 'Sí. Hacemos copias y programación de llaves con chip y mandos para cualquier marca y modelo: copia de mandos nuevos o reparación del suyo.',
  },
  {
    id: 'carcasa',
    question: 'Se me quebró la carcasa del control, ¿la tienen?',
    answer: 'Vendemos carcasas, forros y controles para todo tipo de control de vehículo, para renovar o proteger el suyo.',
  },
  {
    id: 'ignicion',
    question: '¿Reparan el llavín de ignición?',
    answer: 'Sí. Reparamos llavines de ignición, también de motos, e instalamos llavines para vehículos.',
  },
  {
    id: 'ubicacion',
    question: '¿Cómo les envío mi ubicación?',
    answer: `Por WhatsApp al ${business.phone.display}: use el botón «Enviar mi ubicación» de esta página o comparta su ubicación desde el chat. Si prefiere, llámenos y díganos dónde está.`,
  },
];

const allFaqs = [...faqs, ...landingFaqs];

/** Questions in the given order; throws on an unknown id so a typo fails the build. */
export function pickFaqs(ids: ReadonlyArray<string>): Faq[] {
  return ids.map((id) => {
    const faq = allFaqs.find((item) => item.id === id);
    if (!faq) throw new Error(`Unknown FAQ id "${id}"`);
    return faq;
  });
}
