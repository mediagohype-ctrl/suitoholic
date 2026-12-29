"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

export default function SignOutButton({ children, className, onSignOut }: {
  children: ReactNode;
  className: string;
  onSignOut: () => void;
}) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const open = step !== 0;

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, [open]);

  return (
    <>
      <button type="button" aria-haspopup="dialog" className={className} onClick={() => setStep(1)}>
        {children}
      </button>
      {open && (
        <dialog
          ref={dialogRef}
          aria-label="Confirm sign out"
          onCancel={(event) => { event.preventDefault(); setStep(0); }}
          className="visible fixed inset-0 m-auto w-[min(27rem,calc(100%-2rem))] rounded-2xl border border-[#b49a78]/55 bg-[#f6ebdc] p-6 text-left text-[#211b16] shadow-xl backdrop:bg-black/50"
        >
          <p className="text-xs font-bold uppercase tracking-wide text-[#57483b]">Step {step} of 2</p>
          <h2 className="mt-2 font-serif-luxury text-2xl font-bold">{step === 1 ? "Sign out of your account?" : "Confirm sign out"}</h2>
          <p className="mt-2 text-sm text-[#57483b]">{step === 1 ? "Continue if you want to end this session." : "You will need to sign in again to access your account."}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={() => setStep(0)} className="rounded-lg border border-[#b49a78] px-4 py-2 text-sm font-bold">Stay Signed In</button>
            {step === 1 ? (
              <button type="button" onClick={() => setStep(2)} className="rounded-lg bg-black px-4 py-2 text-sm font-bold text-white">Continue</button>
            ) : (
              <button type="button" onClick={() => { setStep(0); onSignOut(); }} className="rounded-lg bg-red-800 px-4 py-2 text-sm font-bold text-white">Confirm Sign Out</button>
            )}
          </div>
        </dialog>
      )}
    </>
  );
}
