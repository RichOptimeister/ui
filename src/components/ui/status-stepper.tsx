"use client"

import * as React from "react"
import { CheckIcon } from "@phosphor-icons/react"
import { ChoicePill } from "./badge"
import { type ChoiceColor } from "../../lib/choice-colors"
import { cn } from "../../lib/utils"

// Status stepper: a vertical status history. 38px rows (row token), 16px dot, 2px connector, 13px label,
// muted "First on dd/mm" on the right.
// Dots: done = choiceGreenBright #048a0e fill + white check, current = focus blue #166ee1 2px ring,
// future = grey 2px ring (choiceGrayLight1 #c4c7cd, GUESS: which grey).
// Connector: green up to the current step, stack-header #e5e9f0 after it (GUESS: connector colours).
type StepState = "done" | "current" | "future"

type Step = {
  id?: string
  label: React.ReactNode
  state: StepState
  /** Date first reached. A Date prints as dd/mm; a string prints as given. */
  date?: Date | string
}

const pad = (n: number) => String(n).padStart(2, "0")
const ddmm = (d: Date | string) => (typeof d === "string" ? d : `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`)

function StepDot({ state }: { state: StepState }) {
  return (
    <span
      data-slot="status-step-dot"
      className={cn(
        "relative z-10 grid size-4 shrink-0 place-content-center rounded-full bg-canvas",
        state === "done" && "bg-choice-green-bright text-on-dark",
        state === "current" && "border-2 border-focus",
        state === "future" && "border-2 border-choice-gray-light1"
      )}
    >
      {state === "done" && <CheckIcon size={10} weight="bold" />}
    </span>
  )
}

function StatusStepper({
  steps,
  datePrefix = "First on",
  className,
  ...props
}: React.ComponentProps<"ol"> & { steps: Step[]; datePrefix?: string }) {
  const reached = (s?: Step) => s?.state === "done" || s?.state === "current"
  return (
    <ol data-slot="status-stepper" className={cn("flex flex-col text-body", className)} {...props}>
      {steps.map((step, i) => {
        const prev = steps[i - 1]
        const next = steps[i + 1]
        return (
          <li
            key={step.id ?? i}
            aria-current={step.state === "current" ? "step" : undefined}
            data-state={step.state}
            className="flex h-row items-center gap-3"
          >
            <span className="relative flex h-full w-4 shrink-0 items-center justify-center">
              {prev && <span aria-hidden className={cn("absolute top-0 bottom-1/2 left-[7px] w-0.5", reached(step) ? "bg-choice-green-bright" : "bg-stack-header")} />}
              {next && <span aria-hidden className={cn("absolute top-1/2 bottom-0 left-[7px] w-0.5", reached(next) ? "bg-choice-green-bright" : "bg-stack-header")} />}
              <StepDot state={step.state} />
            </span>
            <span className={cn("min-w-0 flex-1 truncate", step.state === "current" && "font-medium", step.state === "future" && "text-ink-muted")}>
              {step.label}
            </span>
            {step.date != null && (
              <span className="shrink-0 text-ink-muted tabular-nums">
                {datePrefix} {ddmm(step.date)}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

// Side states that sit outside the linear path (Troubleshooting, Not reported...), shown as choice pills
// under the stepper, indented to the label column.
function StatusStepperSideStates({
  states,
  className,
  ...props
}: React.ComponentProps<"div"> & { states: { id?: string; label: React.ReactNode; color?: ChoiceColor }[] }) {
  if (!states.length) return null
  return (
    <div data-slot="status-stepper-side-states" className={cn("flex flex-wrap items-center gap-1.5 pt-2 pl-7", className)} {...props}>
      {states.map((s, i) => (
        <ChoicePill key={s.id ?? i} color={s.color ?? "grayLight2"}>{s.label}</ChoicePill>
      ))}
    </div>
  )
}

export { StatusStepper, StatusStepperSideStates, type Step as StatusStep, type StepState as StatusStepState }
