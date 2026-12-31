import * as React from "react"
import { cn } from "../../lib/utils"

// Spec: components/Card. White, 6px radius, the soft ring shadow. No border, no heavier shadow.
// interactive: kanban / gallery cards. Rest = popover ring, hover = four-layer card-hover, 0.085s ease-in.
function Card({ className, interactive = false, ...props }: React.ComponentProps<"div"> & { interactive?: boolean }) {
  return (
    <div
      data-slot="card"
      className={cn(
        "rounded-control bg-canvas text-ink",
        interactive
          ? "cursor-pointer shadow-popover transition-shadow duration-[85ms] ease-in hover:shadow-card-hover"
          : "shadow-field",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-header" className={cn("flex flex-col gap-1 px-4 pt-3", className)} {...props} />
}

// Element title above a chart or view: 15px/500.
function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-title" className={cn("text-element-title text-ink", className)} {...props} />
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-description" className={cn("text-body text-ink-muted", className)} {...props} />
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-action" className={cn("ml-auto self-start", className)} {...props} />
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("px-4 py-3", className)} {...props} />
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-footer" className={cn("flex items-center gap-2 border-t border-hairline px-4 py-3", className)} {...props} />
}

export { Card, CardAction, CardHeader, CardTitle, CardDescription, CardContent, CardFooter }
