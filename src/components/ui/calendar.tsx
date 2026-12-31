"use client"

import * as React from "react"
import { cn } from "../../lib/utils"
import { CaretDownIcon as ChevronDownIcon, CaretLeftIcon as ChevronLeftIcon, CaretRightIcon as ChevronRightIcon } from "@phosphor-icons/react"
import {
  DayPicker,
  getDefaultClassNames,
  type DayButton,
} from "react-day-picker"

import { Button } from "./button"

// MEASURED on Airtable's own date field (22 Dec 2026): 285px wide, 12px/32px padding. Left and right a full-height 25px
// button with a hairline, 5% fill on hover. Month 13px/500 at the left. Weeks start on Sunday, two-letter weekdays, no days of
// other months. Days 28px high, 2px apart, 3px radius; selected = blue with white text, today = 5% grey with a 1px #91959c
// line. GUESS: range fill (blueLight2), month and year dropdowns.
function Calendar({
  className,
  classNames,
  showOutsideDays = false,
  captionLayout = "label",
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "group/calendar relative w-fit bg-background px-8 pt-[13px] pb-3.5 text-body leading-[18px] [--cell-size:28px] [[data-slot=card-content]_&]:bg-transparent [[data-slot=popover-content]_&]:bg-transparent",
        String.raw`rtl:[&_.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:[&_.rdp-button\_previous>svg]:rotate-180`,
        className
      )}
      captionLayout={captionLayout}
      formatters={{
        formatWeekdayName: (date) => date.toLocaleDateString("en", { weekday: "short" }).slice(0, 2),
        formatMonthDropdown: (date) =>
          date.toLocaleString("default", { month: "short" }),
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "flex flex-col gap-4 md:flex-row",
          defaultClassNames.months
        ),
        month: cn("flex w-[221px] flex-col gap-2", defaultClassNames.month),
        nav: cn(
          "contents",
          defaultClassNames.nav
        ),
        button_previous: cn(
          "absolute inset-y-0 z-10 flex w-[25px] cursor-pointer items-center justify-center border-black/5 opacity-75 outline-none hover:bg-hover focus-visible:shadow-focus aria-disabled:opacity-40 left-0 border-r",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          "absolute inset-y-0 z-10 flex w-[25px] cursor-pointer items-center justify-center border-black/5 opacity-75 outline-none hover:bg-hover focus-visible:shadow-focus aria-disabled:opacity-40 right-0 border-l",
          defaultClassNames.button_next
        ),
        month_caption: cn(
          "flex h-5 w-full items-center px-2",
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          "flex h-5 w-full items-center gap-1.5 text-body font-medium",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          "relative rounded-control shadow-field has-[:focus]:shadow-focus",
          defaultClassNames.dropdown_root
        ),
        dropdown: cn(
          "absolute inset-0 bg-canvas opacity-0",
          defaultClassNames.dropdown
        ),
        caption_label: cn(
          "font-medium select-none",
          captionLayout === "label"
            ? "text-body"
            : "flex h-8 items-center gap-1 rounded-control pr-1 pl-2 text-body [&>svg]:size-3.5 [&>svg]:text-muted-foreground",
          defaultClassNames.caption_label
        ),
        month_grid: cn("w-full border-collapse", defaultClassNames.month_grid),
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "h-7 flex-1 p-0 text-body leading-7 font-normal text-ink opacity-75 select-none",
          defaultClassNames.weekday
        ),
        week: cn("mt-0.5 flex w-full", defaultClassNames.week),
        week_number_header: cn(
          "w-[var(--cell-size)] p-0 select-none",
          defaultClassNames.week_number_header
        ),
        week_number: cn(
          "p-0 text-[0.8rem] text-muted-foreground select-none",
          defaultClassNames.week_number
        ),
        day: cn(
          "group/day relative h-7 flex-1 p-0 px-px text-center select-none [&:last-child[data-selected=true]_button]:rounded-r-control",
          props.showWeekNumber
            ? "[&:nth-child(2)[data-selected=true]_button]:rounded-l-control"
            : "[&:first-child[data-selected=true]_button]:rounded-l-control",
          defaultClassNames.day
        ),
        range_start: cn(
          "rounded-l-control bg-choice-blue-light2",
          defaultClassNames.range_start
        ),
        range_middle: cn("rounded-none bg-choice-blue-light2", defaultClassNames.range_middle),
        range_end: cn("rounded-r-control bg-choice-blue-light2", defaultClassNames.range_end),
        today: cn(
          "[&:not([data-selected=true])_button]:bg-black/5 [&:not([data-selected=true])_button]:shadow-[inset_0_0_0_1px_var(--color-checkbox-outline)]",
          defaultClassNames.today
        ),
        outside: cn(
          "text-muted-foreground aria-selected:text-muted-foreground",
          defaultClassNames.outside
        ),
        disabled: cn(
          "text-muted-foreground opacity-40",
          defaultClassNames.disabled
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }: React.ComponentProps<"div"> & { rootRef?: React.Ref<HTMLDivElement> }) => {
          return (
            <div
              data-slot="calendar"
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          )
        },
        Chevron: ({ className, orientation, ...props }: React.ComponentProps<typeof ChevronLeftIcon> & { orientation?: string }) => {
          if (orientation === "left") {
            return (
              <ChevronLeftIcon className={cn("size-3", className)} {...props} />
            )
          }

          if (orientation === "right") {
            return (
              <ChevronRightIcon
                className={cn("size-3", className)}
                {...props}
              />
            )
          }

          return (
            <ChevronDownIcon className={cn("size-4", className)} {...props} />
          )
        },
        DayButton: CalendarDayButton,
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-[var(--cell-size)] items-center justify-center text-center">
                {children}
              </div>
            </td>
          )
        },
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames()

  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "flex h-7 w-full min-w-0 flex-col gap-1 leading-none font-normal group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:shadow-focus data-[range-end=true]:rounded-control data-[range-end=true]:rounded-r-control data-[range-end=true]:bg-focus data-[range-end=true]:text-on-dark data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-choice-blue-light2 data-[range-start=true]:rounded-control data-[range-start=true]:rounded-l-control data-[range-start=true]:bg-focus data-[range-start=true]:text-on-dark data-[selected-single=true]:bg-focus data-[selected-single=true]:text-on-dark rounded-chip hover:bg-hover [&>span]:text-caption [&>span]:opacity-70",
        defaultClassNames.day,
        className
      )}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }
