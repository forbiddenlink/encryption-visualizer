import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Lock } from 'lucide-react';
import { PlaybackControls } from '@/components/controls/PlaybackControls';
import { WhyScene } from '@/components/visualizations/Why/WhyScene';
import { SCENE_LOCKS, SCENE_STEPS, locksThroughStep } from '@/data/whyScene';
import { useAutoAdvance } from '@/hooks/useAutoAdvance';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useVisualizationStore } from '@/store/visualizationStore';
import { ROUTES } from '@/router/routes';

export const WhyPage = () => {
  const { currentStep, setTotalSteps, reset, goToStep } = useVisualizationStore();
  const reducedMotion = useReducedMotion();
  const sceneRef = useRef<HTMLDivElement>(null);
  const stepIndex = Math.min(currentStep, SCENE_STEPS.length - 1);
  const step = SCENE_STEPS[stepIndex];
  const earned = locksThroughStep(stepIndex);

  useEffect(() => {
    setTotalSteps(SCENE_STEPS.length);
    reset();
    return () => {
      reset();
      setTotalSteps(0);
    };
  }, [setTotalSteps, reset]);

  useAutoAdvance(SCENE_STEPS.length);

  // The shared shortcut hook ignores key presses while a button has focus, so after you click
  // Next the arrow keys would stop working. Handle that one case here; everything else stays with the hook.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey ||
        (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') ||
        !(target instanceof HTMLElement) || !target.closest('button') || !sceneRef.current?.contains(target)
      ) {
        return;
      }
      event.preventDefault();
      const store = useVisualizationStore.getState();
      if (event.key === 'ArrowRight') store.nextStep();
      else store.previousStep();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="why-page space-y-6 sm:space-y-8">
      <header className="lesson-header">
        <div className="lesson-heading">
          <p className="eyebrow">
            <Link to="/#topics">Field guide</Link> / Study 00 / Orientation
          </p>
          <h1 className="section-title">What runs on cryptography</h1>
          <p className="lesson-description">
            Start here. You check your bank balance on your phone, and five protections do their work before the number appears. Step through the moment, then pick the lesson that opens each one.
          </p>
          <p className="lesson-scope">
            Simplified for teaching. Real banks and apps vary, and this shows one common arrangement.
          </p>
        </div>
      </header>

      <div ref={sceneRef} className="why-stage">
        <div className="why-counter">
          <p className="eyebrow" role="status">
            Locks in this scene: <strong className="why-counter-value">{earned.length}</strong> of {SCENE_LOCKS.length}
          </p>
          <ul className="why-locks" aria-label="Protections">
            {SCENE_LOCKS.map((lock) => {
              const on = earned.includes(lock.id);
              return (
                <li key={lock.id} data-on={on ? 'true' : 'false'}>
                  <Lock aria-hidden="true" size={13} />
                  {lock.label}
                  <span className="sr-only">{on ? ' (in place)' : ' (not yet)'}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <WhyScene stepIndex={stepIndex} reducedMotion={reducedMotion} />

        <nav className="why-steps" aria-label="Scene steps">
          <ol>
            {SCENE_STEPS.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => goToStep(index)}
                  aria-current={index === stepIndex ? 'step' : undefined}
                  aria-label={`Step ${index + 1}: ${item.title}`}
                >
                  {String(index + 1).padStart(2, '0')}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <PlaybackControls />

        <section className="why-panel" aria-labelledby="why-step-title">
          <div aria-live="polite">
            <p className="eyebrow">Step {stepIndex + 1} of {SCENE_STEPS.length}</p>
            <h2 id="why-step-title" className="section-title text-2xl">{step.title}</h2>
            <p className="why-step-text">{step.text}</p>
          </div>

          {step.observer && (
            <div className="why-observer">
              <div>
                <h3 className="eyebrow">They can see</h3>
                <ul>{step.observer.sees.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
              <div>
                <h3 className="eyebrow">They cannot see</h3>
                <ul>{step.observer.cannotSee.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            </div>
          )}

          <div className="why-deeper">
            <h3 className="eyebrow">Go deeper</h3>
            <ul>
              {step.links.map((link) => (
                <li key={link.to + link.label}>
                  <Link to={link.to}>{link.label} <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <section className="guided-callout">
        <div>
          <p className="eyebrow mb-3">Where next</p>
          <h2 className="text-xl mb-2">Ready for the mechanics?</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">The fundamentals path starts with hashing and builds up to public-key encryption.</p>
        </div>
        <Link to={ROUTES.LEARNING_PATHS} className="btn-primary shrink-0">Follow a guided path <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
      </section>
    </div>
  );
};
