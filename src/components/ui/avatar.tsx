import * as React from "react"
import { Avatar as AvatarPrimitive } from "radix-ui"
import { cn } from "../../lib/utils"

// Spec: components/Feedback (Avatar) + LinkPicker. 20px circle, #dde1e6 fill, 9px/600 initials
// fallback when the photo fails. Sizes: 20 (default), 22 (collaborator pill), 26 (picker rows).
const sizes = { sm: "size-5 text-[9px]", md: "size-[22px] text-[9px]", lg: "size-[26px] text-[10px]" } as const

function Avatar({ className, size = "sm", ...props }: React.ComponentProps<typeof AvatarPrimitive.Root> & { size?: keyof typeof sizes }) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn("relative flex shrink-0 overflow-hidden rounded-full", sizes[size], className)}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return <AvatarPrimitive.Image data-slot="avatar-image" className={cn("aspect-square size-full object-cover", className)} {...props} />
}

function AvatarFallback({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn("flex size-full items-center justify-center rounded-full bg-avatar font-semibold uppercase text-ink", className)}
      {...props}
    />
  )
}

// Overlapping avatars (collaborator lists). GUESS: 4px overlap with a 2px white ring.
function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="avatar-group" className={cn("flex -space-x-1 [&>[data-slot=avatar]]:ring-2 [&>[data-slot=avatar]]:ring-canvas", className)} {...props} />
}

export { AvatarGroup, Avatar, AvatarImage, AvatarFallback }
