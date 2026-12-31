"use client"

import { CheckCircleIcon, InfoIcon, CircleNotchIcon, XCircleIcon, WarningIcon, XIcon } from "@phosphor-icons/react"
import { Toaster as Sonner, toast as sonnerToast, type ToasterProps } from "sonner"

// Toast. Spec: components/Alert (toast form). The Alert card (white, 6px, ring, 3px status bar at the
// left) plus the popover shadow. Auto-dismisses after 5s; errors stay until closed.
// Use `toast` from this file (not from "sonner") to get the error rule.
const bar = "before:absolute before:inset-y-0 before:left-0 before:w-[3px]"

const Toaster = ({ ...props }: ToasterProps) => (
  <Sonner
    theme="light"
    offset={{ left: 48, bottom: 48 }}
    duration={5000}
    icons={{
      success: <CheckCircleIcon className="size-4 text-alert-success" />,
      info: <InfoIcon className="size-4 text-alert-info" />,
      warning: <WarningIcon className="size-4 text-alert-warning" />,
      error: <XCircleIcon className="size-4 text-alert-error" />,
      loading: <CircleNotchIcon className="size-4 animate-spin text-ink-muted" />,
    }}
    toastOptions={{
      unstyled: true,
      classNames: {
        toast: `relative flex w-[356px] items-start gap-2 overflow-hidden rounded-control bg-canvas py-2.5 pl-4 pr-3 text-body text-ink shadow-popover-lg ${bar} before:bg-ink-muted`,
        title: "text-label leading-[19.5px] text-ink",
        description: "text-body text-ink-muted",
        icon: "mt-0.5 shrink-0",
        success: "before:bg-alert-success",
        info: "before:bg-alert-info",
        warning: "before:bg-alert-warning",
        error: "before:bg-alert-error",
        actionButton: "ml-auto h-7 shrink-0 rounded-control bg-action-primary px-3 text-body font-medium text-on-dark shadow-field",
        cancelButton: "ml-auto h-7 shrink-0 rounded-control bg-canvas px-2 text-body shadow-field",
        closeButton: "absolute right-1 top-1 grid size-5 place-content-center rounded-xs text-ink-muted hover:bg-hover",
      },
    }}
    {...props}
  />
)

type ToastFn = typeof sonnerToast
const toast: ToastFn = Object.assign((...args: Parameters<ToastFn>) => sonnerToast(...args), sonnerToast, {
  error: ((message, data) => sonnerToast.error(message, { duration: Infinity, closeButton: true, ...data })) as ToastFn["error"],
})

// Airtable's own message after deleting a record, with UNDO. MEASURED 31 Dec 2026: 44px high, #31353e, 4px radius, 18px side padding,
// 13px #f6f8fc text, "UNDO" 13px/500 #a0c6ff, X at the right. It sits 48px from the left and bottom edges.
function undoToast(message: string, onUndo: () => void, data?: Parameters<ToastFn>[1]) {
  return sonnerToast.custom((id) => (
    <div role="status" data-slot="undo-toast" className="flex h-11 w-max items-center gap-[18px] rounded-xs bg-action-primary-hover pl-[18px] pr-2.5 text-body leading-[18px] text-surface-subtle shadow-popover-lg">
      <span>{message}</span>
      <span className="flex items-center gap-2">
        <button type="button" onClick={() => { onUndo(); sonnerToast.dismiss(id) }} className="cursor-pointer rounded-chip font-medium text-choice-blue-light1 uppercase outline-none hover:underline focus-visible:ring-2 focus-visible:ring-choice-blue-light1">Undo</button>
        <button type="button" aria-label="Close" onClick={() => sonnerToast.dismiss(id)} className="grid size-7 cursor-pointer place-content-center rounded-control outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-choice-blue-light1"><XIcon className="size-3.5" /></button>
      </span>
    </div>
  ), {
    position: "bottom-left", duration: 8000, ...data,
    // The wrapper carries the white toast look: switch it off here.
    className: "before:hidden", style: { width: "auto", padding: 0, background: "none", boxShadow: "none", overflow: "visible" },
  }) // GUESS: 8 seconds
}

export { Toaster, toast, undoToast }
