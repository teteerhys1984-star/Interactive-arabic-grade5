import React from 'react';
import { Lesson, Unit } from '../../types/curriculum';
import { LessonShell } from './LessonShell';
import { StepRenderer } from './StepRenderer';
import { LessonIrabReference } from './reading/LessonIrabReference';
import { LUGHATI_ADDITIONS, LUGHATI_READING } from '../../data/reading/lesson3';

/**
 * LessonFlow — the concrete lesson pipeline: LessonShell → StepRenderer.
 * Navigation context is passed through without duplicating lesson logic here.
 */
export const LessonFlow: React.FC<{
  lesson: Lesson;
  unit?: Unit;
  onOpenTest?: () => void;
  onExit?: () => void;
  onGoHome?: () => void;
  onSelectLesson?: (lessonId: string) => void;
}> = ({ lesson, unit, onOpenTest, onExit, onGoHome, onSelectLesson }) => (
  <LessonShell
    lesson={lesson}
    unit={unit}
    onOpenTest={onOpenTest}
    onExit={onExit}
    onGoHome={onGoHome}
    onSelectLesson={onSelectLesson}
    lessonEndContent={lesson.metadata.id === 'lesson3' ? (
      <LessonIrabReference lessonId={lesson.metadata.id} groups={[{ document: LUGHATI_READING, additions: LUGHATI_ADDITIONS }]} />
    ) : null}
    renderStepContent={(step) => <StepRenderer step={step} />}
  />
);
