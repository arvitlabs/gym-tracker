import { useCallback, useMemo, useRef, useState } from 'react';
import { Outlet, useNavigate, useOutletContext } from 'react-router';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import type { Account } from '../../account/data/session';
import { StartWorkoutContext, type StartRequest } from '../startWorkoutContext';
import StartSheet from './StartSheet';

/** Lets every signed-in screen open the Start sheet. */
export default function StartWorkoutLayer() {
  const account = useOutletContext<Account>();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [request, setRequest] = useState<StartRequest>({});
  // The dialog has no trigger of its own to return focus to.
  const opener = useRef<Element | null>(null);
  const open = useCallback((next: StartRequest = {}) => {
    opener.current = document.activeElement;
    setRequest(next);
    setIsOpen(true);
  }, []);
  const value = useMemo(() => ({ isOpen, open }), [isOpen, open]);
  return (
    <StartWorkoutContext value={value}>
      <Outlet context={account} />
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent
          showCloseButton={false}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (opener.current instanceof HTMLElement) opener.current.focus();
          }}
          overlayClassName="bg-black/65 backdrop-blur-none"
          className="top-auto bottom-0 flex max-h-[92dvh] max-w-lg -translate-y-0 flex-col gap-3.5 overflow-y-auto rounded-t-[28px] rounded-b-none border border-workout-border-strong bg-panel-workout px-5 pt-3 pb-[max(1.75rem,env(safe-area-inset-bottom))] font-body text-workout-text ring-0 sm:max-w-lg data-open:zoom-in-100 data-open:slide-in-from-bottom data-closed:zoom-out-100 data-closed:slide-out-to-bottom"
        >
          <StartSheet
            userId={account.userId}
            request={request}
            onStarted={() => {
              setIsOpen(false);
              navigate('/workout');
            }}
          />
        </DialogContent>
      </Dialog>
    </StartWorkoutContext>
  );
}
