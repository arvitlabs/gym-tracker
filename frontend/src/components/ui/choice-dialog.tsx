import type { ReactNode } from 'react';
import { Button } from './button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './dialog';

type Choice = {
  value: string;
  label: string;
  detail?: ReactNode;
};

export function ChoiceDialog({
  open,
  title,
  description,
  choices,
  onClose,
  onSelect,
}: {
  open: boolean;
  title: string;
  description: ReactNode;
  choices: Choice[];
  onClose: () => void;
  onSelect: (value: string) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-h-[85dvh] overflow-auto border-workout-border bg-panel-workout font-body text-workout-text">
        <DialogHeader>
          <DialogTitle className="pr-8 leading-tight">{title}</DialogTitle>
          <DialogDescription className="text-body text-workout-muted">
            {description}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          {choices.map((choice) => (
            <Button
              key={choice.value}
              variant="outline"
              className="h-auto min-h-12 justify-between gap-2 whitespace-normal rounded-xl border-workout-border bg-workout text-left text-body"
              onClick={() => {
                onClose();
                onSelect(choice.value);
              }}
            >
              {choice.label}
              {choice.detail && (
                <span className="text-right text-week-meta text-workout-muted">
                  {choice.detail}
                </span>
              )}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
