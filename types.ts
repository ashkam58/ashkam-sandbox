export type RunnerMessage = 
  | { type: 'CONFETTI' }
  | { type: 'COMPLETE' };

export interface SandboxedRunnerProps {
  htmlContent: string;
  className?: string;
  title?: string;
}

export interface SandboxedRunnerRef {
  reload: () => void;
}
