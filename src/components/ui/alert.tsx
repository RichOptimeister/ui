import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils"

// MEASURED: a tinted box without outline, 6px radius, 8px 12px padding, 16px coloured icon, 13px ink text.
// The tints are Airtable's palest blue, yellow and red, mixed here from existing tokens. GUESS: success (no original).
// For a white card with a coloured bar use notice.tsx.
const alertVariants = cva(
  "grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-control px-3 py-2 text-body text-ink " +
    "has-[>svg]:grid-cols-[16px_1fr] has-[>svg]:gap-x-2 [&>svg]:mt-0.5 [&>svg]:size-4",
  {
    variants: {
      variant: {
        info: "bg-focus/[0.06] [&>svg]:text-focus",
        success: "bg-choice-green-bright/[0.08] [&>svg]:text-choice-green-bright",
        warning: "bg-choice-yellow-bright/[0.14] [&>svg]:text-choice-yellow-dark1",
        error: "bg-danger/[0.06] [&>svg]:text-danger",
      },
    },
    defaultVariants: { variant: "info" },
  }
)

function Alert({ className, variant, ...props }: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return <div data-slot="alert" role={variant === "error" ? "alert" : "status"} className={cn(alertVariants({ variant }), className)} {...props} />
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-title" className={cn("col-start-2 text-label leading-[19.5px] text-ink", className)} {...props} />
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-description" className={cn("col-start-2 text-body text-ink", className)} {...props} />
}

export { Alert, AlertTitle, AlertDescription, alertVariants }
