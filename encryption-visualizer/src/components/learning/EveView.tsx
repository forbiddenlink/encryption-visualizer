import { useId } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { countReadable, scrambleBytes, type EveItem, type EveVisibility } from '@/lib/eve-view';

interface EveViewProps {
  items: EveItem[];
  title?: string;
  /** One line under the list, for example what Eve is assumed not to do. */
  footnote?: string;
  className?: string;
}

const BADGE: Record<EveVisibility, string> = {
  readable: 'Readable',
  hidden: 'Hidden',
  'public-by-design': 'Public by design',
};

export const EveView = ({ items, title = 'What Eve can see', footnote, className = '' }: EveViewProps) => {
  const headingId = useId();
  const reduceMotion = useReducedMotion();
  if (items.length === 0) return null;

  const readable = countReadable(items);
  const fade = { duration: reduceMotion ? 0 : 0.18 };

  return (
    <section aria-labelledby={headingId} className={`glass-card eve-view ${className}`.trim()}>
      <header className="eve-header">
        <div>
          <p className="eyebrow">Eavesdropper&apos;s view</p>
          <h3 id={headingId} className="eve-title">
            {title}
          </h3>
        </div>
        <div className="eve-counter">
          <p role="status" aria-live="polite" aria-atomic="true" className="eve-count">
            Eve can read{' '}
            <m.strong key={readable} initial={{ opacity: reduceMotion ? 1 : 0.2 }} animate={{ opacity: 1 }} transition={fade}>
              {readable}
            </m.strong>{' '}
            of {items.length}
          </p>
          <div className="eve-meter" aria-hidden="true">
            {items.map((item) => (
              <span key={item.label} data-seen={item.visibility !== 'hidden'} />
            ))}
          </div>
        </div>
      </header>

      <ul className="eve-list">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <m.li
              key={item.label}
              className="eve-item"
              data-visibility={item.visibility}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={fade}
            >
              <div className="eve-item-head">
                <span className="eve-label">{item.label}</span>
                <span className="eve-badge">{BADGE[item.visibility]}</span>
              </div>
              <m.div
                key={item.visibility}
                initial={{ opacity: reduceMotion ? 1 : 0 }}
                animate={{ opacity: 1 }}
                transition={fade}
              >
                {item.visibility === 'hidden' ? (
                  <p className="eve-value eve-redacted">
                    <span aria-hidden="true">{scrambleBytes(`${item.label}:${item.value ?? ''}`)}</span>
                    <span className="sr-only">Redacted. Eve cannot read this.</span>
                  </p>
                ) : (
                  item.value && <p className="eve-value">{item.value}</p>
                )}
                {item.note && <p className="eve-note">{item.note}</p>}
              </m.div>
            </m.li>
          ))}
        </AnimatePresence>
      </ul>
      {footnote && <p className="eve-footnote">{footnote}</p>}
    </section>
  );
};
