import React from 'react';
import { m } from 'framer-motion';
import { CheckCircle, XCircle, HelpCircle } from 'lucide-react';
import type { QuizQuestion as QuizQuestionType } from '@/lib/types';

interface QuizQuestionProps {
    question: QuizQuestionType;
    selectedOption: number | null;
    onSelectOption: (index: number) => void;
    isSubmitted: boolean;
    currentIndex?: number;
    totalQuestions?: number;
}

const DIFFICULTY_STYLES: Record<QuizQuestionType['difficulty'], { badge: string; dot: string }> = {
    beginner: {
        badge: 'border-[var(--success)]/30 text-[var(--success)] bg-[var(--success)]/10',
        dot: 'bg-[var(--success)]',
    },
    intermediate: {
        badge: 'border-[var(--warn)]/30 text-[var(--warn)] bg-[var(--warn)]/10',
        dot: 'bg-[var(--warn)]',
    },
    advanced: {
        badge: 'border-[var(--danger)]/30 text-[var(--danger)] bg-[var(--danger)]/10',
        dot: 'bg-[var(--danger)]',
    },
};

export const QuizQuestion: React.FC<QuizQuestionProps> = ({
    question,
    selectedOption,
    onSelectOption,
    isSubmitted,
    currentIndex,
    totalQuestions,
}) => {
    const styles = DIFFICULTY_STYLES[question.difficulty];

    return (
        <div className="space-y-4">
            {/* Progress bar */}
            {currentIndex !== undefined && totalQuestions !== undefined && totalQuestions > 1 && (
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                        <div className="flex gap-1">
                            {Array.from({ length: totalQuestions }, (_, i) => (
                                <div
                                    key={i}
                                    className={`h-1.5 rounded-full transition-all duration-300 ${
                                        i < currentIndex
                                            ? 'w-4 bg-[var(--accent)]'
                                            : i === currentIndex
                                              ? 'w-6 bg-[var(--accent)]'
                                              : 'w-4 bg-slate-200 dark:bg-slate-700'
                                    }`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            <div className="flex items-start gap-3">
                <div className="p-2 bg-[var(--surface-quiet)] dark:bg-[var(--accent)]/15 rounded-lg flex-shrink-0">
                    <HelpCircle className="w-5 h-5 text-[var(--accent)]" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{question.question}</h3>
                    <span className={`inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full border mt-1 ${styles.badge}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${styles.dot}`} />
                        {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
                    </span>
                </div>
            </div>

            <div className="space-y-2 pl-0 sm:pl-2">
                {question.options.map((option, index) => {
                    const isSelected = selectedOption === index;
                    const isCorrect = index === question.correct;
                    const showResult = isSubmitted;

                    let borderColor = 'border-slate-200 dark:border-slate-700';
                    let bgColor = 'bg-slate-50 dark:bg-cyber-dark border border-slate-200 dark:border-white/5';
                    let textColor = 'text-slate-700 dark:text-slate-300';

                    if (showResult) {
                        if (isCorrect) {
                            borderColor = 'border-[var(--success)]/50';
                            bgColor = 'bg-[var(--success)]/10 dark:bg-[var(--success)]/15';
                            textColor = 'text-[var(--success)]';
                        } else if (isSelected && !isCorrect) {
                            borderColor = 'border-[var(--danger)]/50';
                            bgColor = 'bg-[var(--danger)]/10 dark:bg-[var(--danger)]/15';
                            textColor = 'text-[var(--danger)]';
                        } else {
                            bgColor = 'bg-slate-50 dark:bg-cyber-dark border border-slate-200 dark:border-white/5/50';
                            textColor = 'text-slate-400 dark:text-slate-500';
                        }
                    } else if (isSelected) {
                        borderColor = 'border-[var(--accent)]';
                        bgColor = 'bg-[var(--surface-quiet)] dark:bg-[var(--accent)]/15';
                        textColor = 'text-[var(--accent)]';
                    }

                    return (
                        <button
                            key={option}
                            onClick={() => !isSubmitted && onSelectOption(index)}
                            disabled={isSubmitted}
                            className={`w-full text-left p-3 rounded-xl border ${borderColor} ${bgColor} transition-all duration-200 flex items-center justify-between group ${!isSubmitted ? 'hover:bg-slate-100 dark:hover:bg-cyber-surface' : ''}`}
                        >
                            <span className={`text-sm ${textColor} font-medium`}>{option}</span>
                            {showResult && isCorrect && (
                                <CheckCircle className="w-5 h-5 text-[var(--success)]" />
                            )}
                            {showResult && isSelected && !isCorrect && (
                                <XCircle className="w-5 h-5 text-[var(--danger)]" />
                            )}
                        </button>
                    );
                })}
            </div>

            {isSubmitted && (
                <m.div
                    initial={{ opacity: 0, height: 0, scale: 0.95 }}
                    animate={{ opacity: 1, height: 'auto', scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className={`p-3 rounded-xl border ${selectedOption === question.correct ? 'border-[var(--success)]/30 bg-[var(--success)]/10' : 'border-[var(--danger)]/30 bg-[var(--danger)]/10'
                        }`}
                >
                    <div className="flex items-start gap-2">
                        <div className="mt-0.5">
                            {selectedOption === question.correct ? (
                                <CheckCircle className="w-4 h-4 text-[var(--success)]" />
                            ) : (
                                <XCircle className="w-4 h-4 text-[var(--danger)]" />
                            )}
                        </div>
                        <div>
                            <p className={`text-sm font-bold ${selectedOption === question.correct ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                                } mb-1`}>
                                {selectedOption === question.correct ? 'Correct!' : 'Incorrect'}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                {question.explanation}
                            </p>
                        </div>
                    </div>
                </m.div>
            )}
        </div>
    );
};
