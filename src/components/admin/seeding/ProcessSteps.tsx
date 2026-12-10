/* eslint-disable @typescript-eslint/no-unused-vars */
import { memo } from 'react';
import { cx } from '@/utils/cx';

interface ProcessStep {
  number: number;
  title: string;
  description: string;
  /** @deprecated Ignored; steps use BoardUI accent tokens. */
  color?: string;
}

interface ProcessStepsProps {
  steps: ProcessStep[];
  className?: string;
}

function ProcessSteps({ steps, className = "" }: ProcessStepsProps) {
  return (
    <ol className={cx('grid grid-cols-1 gap-4 md:grid-cols-3', className)}>
      {steps.map((step) => (
        <li
          key={step.number}
          className="flex flex-col gap-2 rounded-3xl border border-border-button-default bg-background-primary-default p-5"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-50 text-body-semibold text-accent-600">
              {step.number}
            </span>
            <h3 className="text-headline-medium text-text-primary">{step.title}</h3>
          </div>
          <p className="text-body-2-regular text-text-secondary">{step.description}</p>
        </li>
      ))}
    </ol>
  );
}

export default memo(ProcessSteps);
