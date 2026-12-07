"use client"

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "cn"
import { CheckIcon } from "lucide-react"

/**
 * variant="dot": punto de la línea de tiempo del día. Círculo con borde naranja
 * (relleno si `emphasis`, p. ej. un tour) que al marcarse crece, se pone verde y
 * muestra ✓. El área táctil es de 32 px aunque el punto se vea pequeño.
 */
function Checkbox({
  className,
  variant = "default",
  emphasis = false,
  ...props
}: CheckboxPrimitive.Root.Props & { variant?: "default" | "dot"; emphasis?: boolean }) {
  if (variant === "dot") {
    return (
      <CheckboxPrimitive.Root
        data-slot="checkbox"
        data-emphasis={emphasis || undefined}
        className={cn(
          "group/dot relative grid size-8 shrink-0 cursor-pointer place-items-center rounded-full outline-none disabled:cursor-default",
          className
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          className={cn(
            "grid size-3 place-items-center rounded-full border-2 border-orange bg-card transition-transform duration-150",
            "group-hover/dot:scale-125 group-focus-visible/dot:outline-2 group-focus-visible/dot:outline-offset-2 group-focus-visible/dot:outline-orange",
            "group-data-[emphasis]/dot:bg-orange",
            "group-data-checked/dot:size-[18px] group-data-checked/dot:border-done group-data-checked/dot:bg-done"
          )}
        >
          <CheckboxPrimitive.Indicator className="text-white [&>svg]:size-[11px] [&>svg]:stroke-[3.5]">
            <CheckIcon />
          </CheckboxPrimitive.Indicator>
        </span>
      </CheckboxPrimitive.Root>
    )
  }
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input transition-colors outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary dark:data-checked:bg-primary",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
      >
        <CheckIcon
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
