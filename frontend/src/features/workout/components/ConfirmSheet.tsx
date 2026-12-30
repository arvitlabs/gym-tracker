import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function ConfirmSheet({
  open,
  onOpenChange,
  title,
  description,
  error,
  stay,
  leave,
  disabled = false,
  onLeave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  error?: string;
  /** The safe choice, which only closes the sheet. */
  stay: string;
  leave: string;
  disabled?: boolean;
  onLeave: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-black/65 backdrop-blur-none"
        className="top-auto bottom-0 max-w-lg -translate-y-0 gap-4 rounded-t-3xl rounded-b-none border border-workout-border-strong bg-panel-workout px-5 pt-5 pb-[max(2rem,env(safe-area-inset-bottom))] font-body text-workout-text ring-0 sm:max-w-lg"
      >
        <DialogHeader className="gap-3">
          <span
            aria-hidden
            className="mx-auto h-1 w-10 rounded-full bg-workout-border-strong"
          />
          <DialogTitle className="font-display text-title font-bold uppercase">
            {title}
          </DialogTitle>
          <DialogDescription className="text-body text-workout-soft">
            {description}
          </DialogDescription>
        </DialogHeader>
        {error && (
          <p role="alert" className="text-body text-red-300">
            {error}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Button
            className="min-h-14 rounded-[14px] bg-workout-accent text-body font-bold text-workout-on-accent hover:bg-workout-accent/90"
            onClick={() => onOpenChange(false)}
          >
            {stay}
          </Button>
          <Button
            variant="outline"
            className="min-h-14 rounded-[14px] border-workout-border-strong bg-transparent text-body font-semibold text-workout-text hover:bg-workout-border hover:text-workout-text"
            disabled={disabled}
            onClick={onLeave}
          >
            {leave}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
