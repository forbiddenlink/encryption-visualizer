import { LessonHeader } from '@/components/learning/LessonHeader';
import { PlaybackControls } from '@/components/controls/PlaybackControls';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useExpandedSections } from '@/hooks/useExpandedSections';
import { useAutoAdvance } from '@/hooks/useAutoAdvance';
import { RSAInputPanel } from '@/components/visualizations/RSA/RSAInputPanel';
import { LearningResourceSchema } from '@/components/seo/JsonLd';
import { algorithmSchemas } from '@/data/structuredData';
import { RSAVisualizer } from '@/components/visualizations/RSA/RSAVisualizer';
import { RSAEncryptDecryptPanel } from '@/components/visualizations/RSA/RSAEncryptDecryptPanel';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { generateRSAKeyPairWithSteps } from '@/lib/crypto/rsa';
import { useVisualizationStore } from '@/store/visualizationStore';
import type { RSAKeyPair, RSAStep } from '@/lib/types';
import { Info, AlertTriangle, CheckCircle, Globe, Terminal, FileText, XCircle, Lightbulb, ExternalLink } from 'lucide-react';
import { QuizSystem } from '@/components/educational/QuizSystem';
import { rsaQuizQuestions } from '@/data/quizzes/rsaQuiz';
import { EducationalCard } from '@/components/educational/EducationalCard';
import { rsaEducationalContent } from '@/data/rsaEducationalContent';

const iconMap = {
  info: Info,
  globe: Globe,
  terminal: Terminal,
  file: FileText,
};

export const RSAPage = () => {
  const location = useLocation();
  const schemaData = algorithmSchemas.rsa;

  // Use global visualization store for playback state
  const { steps, currentStep, setSteps, play, reset } = useVisualizationStore();

  // RSA-specific state (keyPair is not needed by other algorithms)
  const [keyPair, setKeyPair] = useState<RSAKeyPair | null>(null);
  const { expandedSections, toggleSection } = useExpandedSections(['whatIsRSA', 'keyGeneration']);

  // Cast steps to RSAStep[] for type safety in this component
  const rsaSteps = steps as RSAStep[];

  const handleGenerate = (keySize: 'small' | 'medium' | 'large') => {
    const { keyPair: newKeyPair, steps: newSteps } = generateRSAKeyPairWithSteps(keySize);
    setKeyPair(newKeyPair);
    setSteps(newSteps);
    reset();
    play();
  };

  // Auto-advance steps when playing
  useAutoAdvance(steps.length);

  return (
    <>
    <LearningResourceSchema
      {...schemaData}
      url={`https://cryptoviz.app${location.pathname}`}
    />
    <div className="space-y-6 sm:space-y-8">
      <LessonHeader slug="rsa" title="RSA Encryption Visualizer" description="Explore public-key cryptography step-by-step" />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Left Column: Input & Visualization */}
        <div className="lg:col-span-2 space-y-6 sm:space-y-8">
          <RSAInputPanel onGenerate={handleGenerate} />

      {steps.length > 0 && <PlaybackControls />}

      {/* Visualizer */}
      <ErrorBoundary>
        <RSAVisualizer steps={rsaSteps} currentStep={currentStep} />
      </ErrorBoundary>

          {/* Encryption/Decryption Panel */}
          {keyPair && rsaSteps.length > 0 && currentStep === rsaSteps.length - 1 && (
            <RSAEncryptDecryptPanel keyPair={keyPair} />
          )}
        </div>

        {/* Right Column: Educational Content */}
        <div id="lesson-notes" className="lesson-notes lg:col-span-1 space-y-4" tabIndex={-1}>
          {/* What is RSA? */}
          <EducationalCard
            title={rsaEducationalContent.whatIsRSA.title}
            isExpanded={expandedSections.has('whatIsRSA')}
            onToggle={() => toggleSection('whatIsRSA')}
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-[var(--surface-quiet)] dark:bg-[var(--accent)]/15 rounded-lg">
                <Info className="w-5 h-5 text-[var(--accent)]" />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {rsaEducationalContent.whatIsRSA.content}
              </p>
            </div>
          </EducationalCard>

          {/* Key Generation Steps */}
          <EducationalCard
            title={rsaEducationalContent.keyGeneration.title}
            isExpanded={expandedSections.has('keyGeneration')}
            onToggle={() => toggleSection('keyGeneration')}
          >
            <div className="space-y-3">
              {rsaEducationalContent.keyGeneration.steps.map((step, idx) => (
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
            title={rsaEducationalContent.securitySecurity.title}
            isExpanded={expandedSections.has('security')}
            onToggle={() => toggleSection('security')}
          >
            <div className="space-y-2">
              {rsaEducationalContent.securitySecurity.notes.map((note, idx) => (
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
            title={rsaEducationalContent.realWorldUse.title}
            isExpanded={expandedSections.has('realWorld')}
            onToggle={() => toggleSection('realWorld')}
          >
            <div className="grid grid-cols-1 gap-2">
              {rsaEducationalContent.realWorldUse.examples.map((example, idx) => {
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
            title={rsaEducationalContent.commonMistakes.title}
            isExpanded={expandedSections.has('commonMistakes')}
            onToggle={() => toggleSection('commonMistakes')}
          >
            <div className="space-y-3">
              {rsaEducationalContent.commonMistakes.mistakes.map((mistake, idx) => (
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
            title={rsaEducationalContent.furtherLearning.title}
            isExpanded={expandedSections.has('furtherLearning')}
            onToggle={() => toggleSection('furtherLearning')}
          >
            <div className="space-y-2">
              {rsaEducationalContent.furtherLearning.resources.map((resource, idx) => (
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
          <QuizSystem questions={rsaQuizQuestions} title="RSA Knowledge Check" algorithmId="rsa" />
    </div>
    </>
  );
};
