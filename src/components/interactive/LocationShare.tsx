import { useState } from 'react';
import { AnimatePresence, MotionConfig, m } from 'motion/react';
import { PhoneIcon, WhatsAppIcon } from '../ui/icons';
import { useHydrated } from '../../utils/useHydrated';
import { withLazyMotion } from '../../utils/motion';

interface LocationShareProps {
  whatsappNumber: string;
  phone: { href: string; display: string };
}

type Status = 'idle' | 'locating' | 'ready' | 'error';

interface Coords {
  lat: number;
  lng: number;
}

const easePremium = [0.22, 1, 0.36, 1] as const;
const pinSpring = { type: 'spring', stiffness: 420, damping: 18, mass: 0.8 } as const;

const waHref = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

/** 4 decimals ≈ 11 m: precise enough to find the person, short enough to read. */
const fixed = (value: number) => value.toFixed(4);

const statusLabel: Record<Status, string> = {
  idle: 'Ubicación · sin compartir',
  locating: 'Buscando su ubicación…',
  ready: 'Ubicación lista',
  error: 'Ubicación no disponible',
};

/**
 * "Estoy aquí": reads the visitor's position (only when they press the button)
 * and turns it into a WhatsApp message with a Google Maps link, so the
 * locksmith knows exactly where to go. The coordinates never leave the device
 * except inside the message the visitor chooses to send.
 *
 * The send action is a real `wa.me` link (not a script redirect), so the
 * Google Ads click conversion keeps measuring it. Before hydration, or if the
 * browser has no geolocation, the plain WhatsApp link is the whole UI.
 */
function LocationShare({ whatsappNumber, phone }: LocationShareProps) {
  const hydrated = useHydrated();
  const [status, setStatus] = useState<Status>('idle');
  const [coords, setCoords] = useState<Coords | null>(null);

  const canLocate = hydrated && 'geolocation' in navigator;
  const fallbackHref = waHref(whatsappNumber, 'Hola, necesito un cerrajero. Estoy en: ');
  const sendHref = coords
    ? waHref(whatsappNumber, `Hola, necesito un cerrajero. Mi ubicación: https://maps.google.com/?q=${fixed(coords.lat)},${fixed(coords.lng)}`)
    : fallbackHref;

  const locate = () => {
    setStatus('locating');
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        setCoords({ lat: c.latitude, lng: c.longitude });
        setStatus('ready');
      },
      () => setStatus('error'),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-ink p-6 text-paper sm:p-8">
        {/* Radar: rings pulse while locating; the pin drops in once the position is known. */}
        <div aria-hidden="true" className="relative mx-auto grid aspect-square w-full max-w-[15rem] place-items-center">
          {[1, 0.72, 0.44].map((scale) => (
            <span key={scale} className="absolute rounded-full ring-1 ring-paper/12" style={{ inset: `${(1 - scale) * 50}%` }} />
          ))}
          <span className="absolute inset-x-0 top-1/2 h-px bg-paper/8" />
          <span className="absolute inset-y-0 left-1/2 w-px bg-paper/8" />
          {status === 'locating' &&
            [0, 0.6, 1.2].map((delay) => (
              <span
                key={delay}
                className="absolute inset-[30%] rounded-full bg-cobalt-bright/25 motion-safe:animate-live-ping"
                style={{ animationDelay: `${delay}s` }}
              />
            ))}

          <AnimatePresence mode="wait" initial={false}>
            {status === 'ready' ? (
              <m.svg
                key="pin"
                viewBox="0 0 24 24"
                className="relative size-14 text-cobalt-bright"
                initial={{ y: -36, opacity: 0, scale: 0.6 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={pinSpring}
              >
                <path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
              </m.svg>
            ) : (
              <m.span
                key="dot"
                className="relative grid size-4 place-items-center"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.3, ease: easePremium }}
              >
                <span className={`absolute inset-0 rounded-full ${status === 'error' ? 'bg-signal' : 'bg-paper'}`} />
              </m.span>
            )}
          </AnimatePresence>
        </div>

        <p className="mt-6 text-center font-mono text-label text-paper/60 uppercase" role="status" aria-live="polite">
          {statusLabel[status]}
          {status === 'ready' && coords && (
            <span className="mt-1 block text-paper tabular-nums normal-case">
              {fixed(coords.lat)}°, {fixed(coords.lng)}°
            </span>
          )}
        </p>

        <div className="mt-6 grid gap-3">
          {status === 'ready' ? (
            <a
              href={sendHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group/send inline-flex h-14 items-center justify-center gap-3 rounded-full bg-paper px-6 text-[0.9375rem] font-medium tracking-[-0.01em] text-ink transition-[background-color,scale] duration-300 ease-premium hover:bg-white active:scale-[0.97]"
            >
              <WhatsAppIcon className="size-[1.1em] transition-transform duration-500 ease-spring group-hover/send:-rotate-12" />
              Enviar mi ubicación por WhatsApp
            </a>
          ) : canLocate ? (
            <button
              type="button"
              onClick={locate}
              disabled={status === 'locating'}
              className="group/loc inline-flex h-14 items-center justify-center gap-3 rounded-full bg-paper px-6 text-[0.9375rem] font-medium tracking-[-0.01em] text-ink transition-[background-color,scale,opacity] duration-300 ease-premium hover:bg-white active:scale-[0.97] disabled:opacity-70"
            >
              <svg viewBox="0 0 24 24" className="size-[1.1em] transition-transform duration-500 ease-spring group-hover/loc:rotate-45" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="7" />
                <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              </svg>
              {status === 'locating' ? 'Buscando…' : status === 'error' ? 'Intentar de nuevo' : 'Usar mi ubicación'}
            </button>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <a
              href={fallbackHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full text-sm font-medium ring-1 ring-paper/20 transition-[box-shadow,background-color] duration-300 ease-premium ring-inset hover:bg-paper/[0.06] hover:ring-paper/45"
            >
              <WhatsAppIcon className="size-4" />
              Escribir
            </a>
            <a
              href={phone.href}
              aria-label={`Llamar al ${phone.display}`}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full text-sm font-medium ring-1 ring-paper/20 transition-[box-shadow,background-color] duration-300 ease-premium ring-inset hover:bg-paper/[0.06] hover:ring-paper/45"
            >
              <PhoneIcon className="size-4" />
              Llamar
            </a>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {status === 'error' && (
            <m.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35, ease: easePremium }}
              className="overflow-hidden text-center text-sm text-pretty text-paper/70"
            >
              <span className="block pt-4">No pudimos leer su ubicación. Escríbanos y díganos dónde está, o llámenos.</span>
            </m.p>
          )}
        </AnimatePresence>

        <p className="mt-5 text-center text-xs text-pretty text-paper/50">
          Su ubicación solo se usa para armar el mensaje de WhatsApp. No la guardamos.
        </p>
      </div>
    </MotionConfig>
  );
}

export default withLazyMotion(LocationShare);
