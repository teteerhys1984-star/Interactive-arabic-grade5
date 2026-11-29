import React from 'react';
import { Lesson, Unit } from '../../types/curriculum';
import { LessonShell } from './LessonShell';
import { StepRenderer } from './StepRenderer';
import { LessonIrabReference } from './reading/LessonIrabReference';
import { readingGroupsForLesson } from '../../data/reading/pr6';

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
    // One central reference at the end of the lesson, for every lesson that has
    // authored reading groups. It renders nothing when no group has an approved,
    // revealable parse, so no empty tab is ever created.
    lessonEndContent={(
      <LessonIrabReference lessonId={lesson.metadata.id} groups={readingGroupsForLesson(lesson.metadata.id)} />
    )}
    renderStepContent={(step) => <StepRenderer step={step} />}
  />
);
