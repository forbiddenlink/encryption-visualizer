import { useEffect } from 'react';
import { LessonHeader } from '@/components/learning/LessonHeader';
import { PlaybackControls } from '@/components/controls/PlaybackControls';
import { useExpandedSections } from '@/hooks/useExpandedSections';
import { useAutoAdvance } from '@/hooks/useAutoAdvance';
import { TriageBoard } from '@/components/visualizations/PostQuantum/TriageBoard';
import { HarvestTimeline } from '@/components/visualizations/PostQuantum/HarvestTimeline';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { pqSteps } from '@/lib/crypto/post-quantum';
import { useVisualizationStore } from '@/store/visualizationStore';
import { Info, AlertTriangle, CheckCircle, Globe, Terminal, XCircle, Lightbulb, ExternalLink, Atom, Link2 } from 'lucide-react';
import { QuizSystem } from '@/components/educational/QuizSystem';
import { postQuantumQuizQuestions } from '@/data/quizzes/postQuantumQuiz';
import { EducationalCard } from '@/components/educational/EducationalCard';
import { postQuantumEducationalContent as content } from '@/data/postQuantumEducationalContent';

const iconMap = {
  globe: Globe,
  terminal: Terminal,
};

export const PostQuantumPage = () => {
  const { steps, currentStep, setSteps, play, reset } = useVisualizationStore();

  const { expandedSections, toggleSection } = useExpandedSections(['whatChanges', 'shorVersusGrover']);

  // The board is useful before anyone presses a button, so load the steps on arrival.
  useEffect(() => {
    setSteps(pqSteps);
  }, [setSteps]);

  const handleStart = () => {
    setSteps(pqSteps);
    reset();
    play();
  };

  useAutoAdvance(steps.length);

  return (
    <div className="space-y-6 sm:space-y-8">
      <LessonHeader
        slug="post-quantum"
        title="What Quantum Computers Break"
        description="Apply Shor and Grover to eight common algorithms. See which break, which weaken, and which hold."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Left Column: Visualization */}
        <div className="lg:col-span-2 space-y-6 sm:space-y-8 min-w-0">
          <div className="glass-card p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Run the triage</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Step through each attack, or switch the board to Pick an attack and apply Shor and Grover yourself.
                </p>
              </div>
              <button
                onClick={handleStart}
                className="px-6 py-3 bg-[var(--action)] rounded-2xl text-white font-bold hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              >
                <Atom className="w-5 h-5" />
                Start Quantum Triage
              </button>
            </div>
          </div>

          {steps.length > 0 && <PlaybackControls />}

          <ErrorBoundary>
            <TriageBoard currentStep={currentStep} />
          </ErrorBoundary>

          <ErrorBoundary>
            <HarvestTimeline />
          </ErrorBoundary>
        </div>

        {/* Right Column: Educational Content */}
        <div id="lesson-notes" className="lesson-notes lg:col-span-1 space-y-4" tabIndex={-1}>
          <EducationalCard
            title={content.whatChanges.title}
            isExpanded={expandedSections.has('whatChanges')}
            onToggle={() => toggleSection('whatChanges')}
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-[var(--surface-quiet)] dark:bg-[var(--surface-quiet)] rounded-lg">
                <Info className="w-5 h-5 text-[var(--accent)] dark:text-[var(--accent)]" />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{content.whatChanges.content}</p>
            </div>
          </EducationalCard>

          <EducationalCard
            title={content.shorVersusGrover.title}
            isExpanded={expandedSections.has('shorVersusGrover')}
            onToggle={() => toggleSection('shorVersusGrover')}
          >
            <div className="space-y-3">
              {content.shorVersusGrover.items.map((item) => (
                <div key={item.name} className="bg-slate-50 dark:bg-cyber-dark border border-slate-200 dark:border-white/5 p-3 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{item.name}</h4>
                    <span className="text-[10px] font-bold text-[var(--accent)] dark:text-[var(--accent)] uppercase bg-[var(--surface-quiet)] dark:bg-[var(--surface-quiet)] px-2 py-0.5 rounded-full">
                      {item.effect}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">{item.description}</p>
                  <a
                    href={item.link}
                    className="text-xs text-[var(--accent)] dark:text-[var(--accent)] underline hover:text-[var(--action-hover)]  transition-colors flex items-center gap-1"
                  >
                    <Link2 className="w-3 h-3" />
                    See the algorithm it targets
                  </a>
                </div>
              ))}
            </div>
          </EducationalCard>

          <EducationalCard
            title={content.symmetricNuance.title}
            isExpanded={expandedSections.has('symmetricNuance')}
            onToggle={() => toggleSection('symmetricNuance')}
          >
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{content.symmetricNuance.content}</p>
          </EducationalCard>

          <EducationalCard
            title={content.harvestNow.title}
            isExpanded={expandedSections.has('harvestNow')}
            onToggle={() => toggleSection('harvestNow')}
          >
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{content.harvestNow.content}</p>
          </EducationalCard>

          <EducationalCard
            title={content.replacements.title}
            isExpanded={expandedSections.has('replacements')}
            onToggle={() => toggleSection('replacements')}
          >
            <div className="space-y-2">
              {content.replacements.items.map((item) => (
                <div key={item.name} className="bg-slate-50 dark:bg-cyber-dark border border-slate-200 dark:border-white/5 p-3 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{item.name}</h4>
                    <span className="text-[10px] font-bold text-[var(--accent)] dark:text-[var(--accent)] uppercase bg-[var(--surface-quiet)] dark:bg-[var(--surface-quiet)] px-2 py-0.5 rounded-full">
                      {item.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{item.description}</p>
                </div>
              ))}
              <p className="text-xs text-slate-500 dark:text-slate-400">{content.replacements.note}</p>
            </div>
          </EducationalCard>

          <EducationalCard
            title={content.timeline.title}
            isExpanded={expandedSections.has('timeline')}
            onToggle={() => toggleSection('timeline')}
          >
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{content.timeline.content}</p>
          </EducationalCard>

          <EducationalCard
            title={content.securityNotes.title}
            isExpanded={expandedSections.has('security')}
            onToggle={() => toggleSection('security')}
          >
            <div className="space-y-2">
              {content.securityNotes.notes.map((note, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  {note.type === 'strength' && <CheckCircle className="w-4 h-4 text-[var(--success)] flex-shrink-0 mt-0.5" />}
                  {note.type === 'warning' && <AlertTriangle className="w-4 h-4 text-[var(--warn)] flex-shrink-0 mt-0.5" />}
                  {note.type === 'info' && <Info className="w-4 h-4 text-[var(--accent)] flex-shrink-0 mt-0.5" />}
                  <p className="text-xs text-slate-600 dark:text-slate-300">{note.text}</p>
                </div>
              ))}
            </div>
          </EducationalCard>

          <EducationalCard
            title={content.realWorldUse.title}
            isExpanded={expandedSections.has('realWorld')}
            onToggle={() => toggleSection('realWorld')}
          >
            <div className="grid grid-cols-1 gap-2">
              {content.realWorldUse.examples.map((example, idx) => {
                const Icon = iconMap[example.icon as keyof typeof iconMap] || Globe;
                return (
                  <div key={idx} className="bg-slate-50 dark:bg-cyber-dark border border-slate-200 dark:border-white/5 p-3 rounded-xl flex items-center gap-3">
                    <div className="p-2 bg-[var(--surface-quiet)] dark:bg-[var(--surface-quiet)] rounded-lg flex-shrink-0">
                      <Icon className="w-4 h-4 text-[var(--accent)] dark:text-[var(--accent)]" />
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

          <EducationalCard
            title={content.commonMistakes.title}
            isExpanded={expandedSections.has('commonMistakes')}
            onToggle={() => toggleSection('commonMistakes')}
          >
            <div className="space-y-3">
              {content.commonMistakes.mistakes.map((mistake, idx) => (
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

          <EducationalCard
            title={content.furtherLearning.title}
            isExpanded={expandedSections.has('furtherLearning')}
            onToggle={() => toggleSection('furtherLearning')}
          >
            <div className="space-y-2">
              {content.furtherLearning.resources.map((resource, idx) => (
                <a
                  key={idx}
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-slate-50 dark:bg-cyber-dark border border-slate-200 dark:border-white/5 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-cyber-surface transition-colors group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-semibold text-[var(--accent)] dark:text-[var(--accent)] uppercase tracking-wider">
                      {resource.type}
                    </span>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-[var(--action-hover)] transition-colors" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-0.5">{resource.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{resource.description}</p>
                </a>
              ))}
            </div>
          </EducationalCard>

        </div>
      </div>
          <QuizSystem questions={postQuantumQuizQuestions} title="Post-Quantum Knowledge Check" algorithmId="post-quantum" />
    </div>
  );
};
