import React from "react"
import { createRoot } from "react-dom/client"
import "./gallery.css"
import { TooltipProvider } from "../src/components/ui/tooltip"
import { Toaster } from "../src/components/ui/sonner"
import { App } from "./App"
import { Interface } from "./Interface"

// ?page=kanban shows one page of the demo interface on its own, at the full size of the window.
const page = new URLSearchParams(location.search).get("page")

createRoot(document.getElementById("root")!).render(<React.StrictMode>{page ? <TooltipProvider><div className="h-dvh"><Interface initial={page as "grid"} nav={false} /></div><Toaster /></TooltipProvider> : <App />}</React.StrictMode>)

// Screenshot helper: ?open=<overlay> also turns animations off so headless captures settle.
if (new URLSearchParams(location.search).has("open")) {
  const s = document.createElement("style")
  s.textContent = "*,*::before,*::after{animation:none!important;transition:none!important}"
  document.head.appendChild(s)
}
