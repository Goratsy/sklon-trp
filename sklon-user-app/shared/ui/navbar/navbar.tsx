import { Clock, type LucideIcon } from 'lucide-react'
import * as React from 'react'

import { cn } from '@/shared/lib/utils'

export interface NavbarItem {
  active?: boolean
  badge?: number
  historyIcon?: boolean
  href?: string
  icon: LucideIcon
  label: string
  onClick?: () => void
}

export interface NavbarProps extends React.HTMLAttributes<HTMLElement> {
  items: NavbarItem[]
}

const Navbar = React.forwardRef<HTMLElement, NavbarProps>(
  ({ className, items, ...props }, ref) => {
    return (
      <nav
        className={cn(
          'fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around rounded-t-3xl bg-[#3721DD] px-4 py-3 shadow-lg',
          className,
        )}
        ref={ref}
        {...props}
      >
        {items.map((item, index) => {
          const Icon = item.icon
          const isActive = item.active ?? false

          return (
            <button
              aria-label={item.label}
              className="relative flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-2 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              key={index}
              onClick={item.onClick}
              type="button"
            >
              {isActive
                ? (
                    <div className="relative flex items-center justify-center rounded-lg bg-orange-500 p-2">
                      <Icon className="h-6 w-6 text-white" />
                      {item.historyIcon
                        ? (
                            <div className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-orange-600">
                              <Clock className="h-2.5 w-2.5 text-white" />
                            </div>
                          )
                        : null}
                    </div>
                  )
                : (
                    <>
                      <Icon className="h-6 w-6 text-white" />
                      {item.badge !== undefined && item.badge > 0
                        ? (
                            <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-semibold text-white">
                              {item.badge > 9 ? '9+' : item.badge}
                            </div>
                          )
                        : null}
                    </>
                  )}
            </button>
          )
        })}
      </nav>
    )
  },
)

Navbar.displayName = 'Navbar'

export { Navbar }
