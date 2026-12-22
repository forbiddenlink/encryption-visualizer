import { Link } from 'react-router-dom';
import { ROUTES } from '@/router/routes';
import { LessonHeader } from '@/components/learning/LessonHeader';
import { PlaybackControls } from '@/components/controls/PlaybackControls';
import { EveView } from '@/components/learning/EveView';
import { dhEveItems, DH_EVE_FOOTNOTE } from '@/lib/eve-view-items';
import { useExpandedSections } from '@/hooks/useExpandedSections';
import { useAutoAdvance } from '@/hooks/useAutoAdvance';
import { DHInputPanel } from '@/components/visualizations/DiffieHellman/DHInputPanel';
import { DHVisualizer } from '@/components/visualizations/DiffieHellman/DHVisualizer';
import { DHPlayground } from '@/components/visualizations/DiffieHellman/DHPlayground';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { generateDHKeyExchangeWithSteps } from '@/lib/crypto/diffie-hellman';
import { useVisualizationStore } from '@/store/visualizationStore';
import type { DHStep } from '@/lib/types';
import { Info, AlertTriangle, CheckCircle, Globe, Terminal, FileText, XCircle, Lightbulb, ExternalLink } from 'lucide-react';
import { QuizSystem } from '@/components/educational/QuizSystem';
import { diffieHellmanQuizQuestions } from '@/data/quizzes/diffieHellmanQuiz';
import { EducationalCard } from '@/components/educational/EducationalCard';
import { diffieHellmanEducationalContent } from '@/data/diffieHellmanEducationalContent';

const iconMap = {
  info: Info,
  globe: Globe,
  terminal: Terminal,
  file: FileText,
};

export const DiffieHellmanPage = () => {
  // Use global visualization store for playback state
  const { steps, currentStep, setSteps, play, reset } = useVisualizationStore();

  // DH-specific state
  const { expandedSections, toggleSection } = useExpandedSections(['whatIsDH', 'keyExchangeSteps']);

  // Cast steps to DHStep[] for type safety in this component
  const dhSteps = steps as DHStep[];

  const handleGenerate = (keySize: 'small' | 'medium' | 'large') => {
    const { steps: newSteps } = generateDHKeyExchangeWithSteps(keySize);
    setSteps(newSteps);
    reset();
    play();
  };

  // Auto-advance steps when playing
  useAutoAdvance(steps.length);

  return (
    <div className="space-y-6 sm:space-y-8">
      <LessonHeader slug="diffie-hellman" title="Diffie-Hellman Key Exchange" description="Watch how two parties establish a shared secret over an insecure channel" />

      <p><Link to={ROUTES.SECRET_MACHINE} className="underline underline-offset-4">Try it with a friend on the Secret Machine</Link></p>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Left Column: Input & Visualization */}
        <div className="lg:col-span-2 space-y-6 sm:space-y-8">
          <DHInputPanel onGenerate={handleGenerate} />

          {steps.length > 0 && <PlaybackControls />}

          {steps.length > 0 && <EveView items={dhEveItems(dhSteps, currentStep)} footnote={DH_EVE_FOOTNOTE} endpoints={{ sender: 'Alice', receiver: 'Bob' }} />}

          {/* Visualizer */}
          <ErrorBoundary>
            <DHVisualizer steps={dhSteps} currentStep={currentStep} />
          </ErrorBoundary>

          {/* DH Playground */}
          <DHPlayground />
        </div>

        {/* Right Column: Educational Content */}
        <div id="lesson-notes" className="lesson-notes lg:col-span-1 space-y-4" tabIndex={-1}>
          {/* What is Diffie-Hellman? */}
          <EducationalCard
            title={diffieHellmanEducationalContent.whatIsDH.title}
            isExpanded={expandedSections.has('whatIsDH')}
            onToggle={() => toggleSection('whatIsDH')}
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-[var(--surface-quiet)] dark:bg-[var(--accent)]/15 rounded-lg">
                <Info className="w-5 h-5 text-[var(--accent)]" />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {diffieHellmanEducationalContent.whatIsDH.content}
              </p>
            </div>
          </EducationalCard>

          {/* Key Exchange Steps */}
          <EducationalCard
            title={diffieHellmanEducationalContent.keyExchangeSteps.title}
            isExpanded={expandedSections.has('keyExchangeSteps')}
            onToggle={() => toggleSection('keyExchangeSteps')}
          >
            <div className="space-y-3">
              {diffieHellmanEducationalContent.keyExchangeSteps.steps.map((step, idx) => (
                <div key={idx} className="bg-slate-50 dark:bg-cyber-dark border border-slate-200 dark:border-white/5 p-3 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: step.color }}
                    />
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{step.name}</h4>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">{step.description}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-500 font-mono">{step.detail}</p>
                </div>
              ))}
            </div>
          </EducationalCard>

          {/* Security Notes */}
          <EducationalCard
            title={diffieHellmanEducationalContent.securityInfo.title}
            isExpanded={expandedSections.has('security')}
            onToggle={() => toggleSection('security')}
          >
            <div className="space-y-2">
              {diffieHellmanEducationalContent.securityInfo.notes.map((note, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  {note.type === 'strength' && <CheckCircle className="w-4 h-4 text-[var(--success)] flex-shrink-0 mt-0.5" />}
                  {note.type === 'warning' && <AlertTriangle className="w-4 h-4 text-[var(--warn)] flex-shrink-0 mt-0.5" />}
                  {note.type === 'info' && <Info className="w-4 h-4 text-[var(--accent)] flex-shrink-0 mt-0.5" />}
                  <p className="text-xs text-slate-600 dark:text-slate-300">{note.text}</p>
                </div>
              ))}
            </div>
          </EducationalCard>

          {/* Real-World Use */}
          <EducationalCard
            title={diffieHellmanEducationalContent.realWorldUse.title}
            isExpanded={expandedSections.has('realWorld')}
            onToggle={() => toggleSection('realWorld')}
          >
            <div className="grid grid-cols-1 gap-2">
              {diffieHellmanEducationalContent.realWorldUse.examples.map((example, idx) => {
                const Icon = iconMap[example.icon as keyof typeof iconMap] || Globe;
                return (
                  <div key={idx} className="bg-slate-50 dark:bg-cyber-dark border border-slate-200 dark:border-white/5 p-3 rounded-xl flex items-center gap-3">
                    <div className="p-2 bg-[var(--surface-quiet)] dark:bg-[var(--accent)]/15 rounded-lg flex-shrink-0">
                      <Icon className="w-4 h-4 text-[var(--accent)]" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-0.5">{example.name}</h4>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">{example.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </EducationalCard>

          {/* Common Mistakes */}
          <EducationalCard
            title={diffieHellmanEducationalContent.commonMistakes.title}
            isExpanded={expandedSections.has('commonMistakes')}
            onToggle={() => toggleSection('commonMistakes')}
          >
            <div className="space-y-3">
              {diffieHellmanEducationalContent.commonMistakes.mistakes.map((mistake, idx) => (
                <div key={idx} className="bg-slate-50 dark:bg-cyber-dark border border-slate-200 dark:border-white/5 p-3 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <XCircle className="w-4 h-4 text-[var(--danger)] flex-shrink-0" />
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{mistake.mistake}</h4>
                  </div>
                  <p className="text-xs text-[var(--danger)] mb-1">{mistake.why}</p>
                  <div className="flex items-start gap-1.5 mt-2">
                    <Lightbulb className="w-3 h-3 text-[var(--success)] flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-[var(--success)]">{mistake.solution}</p>
                  </div>
                </div>
              ))}
            </div>
          </EducationalCard>

          {/* Further Learning */}
          <EducationalCard
            title={diffieHellmanEducationalContent.furtherLearning.title}
            isExpanded={expandedSections.has('furtherLearning')}
            onToggle={() => toggleSection('furtherLearning')}
          >
            <div className="space-y-2">
              {diffieHellmanEducationalContent.furtherLearning.resources.map((resource, idx) => (
                <a
                  key={idx}
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-slate-50 dark:bg-cyber-dark border border-slate-200 dark:border-white/5 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-cyber-surface transition-colors group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-semibold text-[var(--accent)] uppercase tracking-wider">
                      {resource.type}
                    </span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[var(--accent)] transition-colors" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-0.5">{resource.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{resource.description}</p>
                </a>
              ))}
            </div>
          </EducationalCard>

          {/* Interactive Quiz */}
        </div>
      </div>
          <QuizSystem questions={diffieHellmanQuizQuestions} title="Diffie-Hellman Knowledge Check" algorithmId="diffie-hellman" />
    </div>
  );
};
