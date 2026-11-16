'use client';

import { X } from 'lucide-react';
import * as React from 'react';
import { Drawer as DrawerPrimitive } from 'vaul';

import { cn } from '@/shared/lib/utils';

type DrawerContentProps = React.ComponentProps<typeof DrawerPrimitive.Content> & {
  shouldDisplayCloser?: boolean;
};

function Drawer({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  return <DrawerPrimitive.Root data-slot="drawer" {...props} />;
}

function DrawerTrigger({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

function DrawerPortal({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />;
}

function DrawerClose({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

function DrawerOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return (
    <DrawerPrimitive.Overlay
      className={cn(
        'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50',
        'tounch-auto',
        className,
      )}
      data-slot="drawer-overlay"
      {...props}
    />
  );
}

function DrawerContent({ children, className, shouldDisplayCloser, ...props }: DrawerContentProps) {
  return (
    <DrawerPortal data-slot="drawer-portal">
      <DrawerOverlay />
      <DrawerPrimitive.Content
        className={cn(
          'group/drawer-content bg-white fixed z-50 flex flex-col border-[1.5px] border-secondary',
          '[-webkit-overflow-scrolling:touch] no-scrollbar',
          'overscroll-contain',
          'after:hidden',
          className,

          // === TOP ===
          'data-[vaul-drawer-direction=top]:inset-x-0',
          'data-[vaul-drawer-direction=top]:top-0',
          'data-[vaul-drawer-direction=top]:mb-24',
          'data-[vaul-drawer-direction=top]:max-h-[80vh]',
          'data-[vaul-drawer-direction=top]:rounded-b-[30px]',
          'data-[vaul-drawer-direction=top]:border-b',
          'data-[vaul-drawer-direction=top]:overflow-y-auto',
          'data-[vaul-drawer-direction=top]:[touch-action:pan-y]',

          // === BOTTOM ===
          'data-[vaul-drawer-direction=bottom]:inset-x-0',
          'data-[vaul-drawer-direction=bottom]:bottom-0',
          'data-[vaul-drawer-direction=bottom]:mt-24',
          'data-[vaul-drawer-direction=bottom]:max-h-[80vh]',
          'data-[vaul-drawer-direction=bottom]:rounded-t-[30px]',
          'data-[vaul-drawer-direction=bottom]:border-t',
          'data-[vaul-drawer-direction=bottom]:overflow-y-auto',
          'data-[vaul-drawer-direction=bottom]:[touch-action:pan-y]',

          // === RIGHT ===
          'data-[vaul-drawer-direction=right]:inset-y-0',
          'data-[vaul-drawer-direction=right]:right-0',
          'data-[vaul-drawer-direction=right]:w-3/4',
          'data-[vaul-drawer-direction=right]:border-l',
          'data-[vaul-drawer-direction=right]:sm:max-w-sm',
          'data-[vaul-drawer-direction=right]:h-full',
          'data-[vaul-drawer-direction=right]:overflow-y-auto',
          'data-[vaul-drawer-direction=right]:[touch-action:pan-x]',

          // === LEFT ===
          'data-[vaul-drawer-direction=left]:inset-y-0',
          'data-[vaul-drawer-direction=left]:left-0',
          'data-[vaul-drawer-direction=left]:w-3/4',
          'data-[vaul-drawer-direction=left]:border-r',
          'data-[vaul-drawer-direction=left]:sm:max-w-sm',
          'data-[vaul-drawer-direction=left]:h-full',
          'data-[vaul-drawer-direction=left]:overflow-y-auto',
          'data-[vaul-drawer-direction=left]:[touch-action:pan-x]',
        )}
        data-slot="drawer-content"
        {...props}
      >
        <div className="bg-muted mx-auto mt-[5px] hidden h-[5px] w-[35px] shrink-0 rounded-full group-data-[vaul-drawer-direction=bottom]/drawer-content:block" />
        {shouldDisplayCloser && (
          <DrawerClose asChild>
            <X
              className="absolute right-[17px] top-[17px] size-[23px] cursor-pointer duration-200 ease-in-out active:opacity-70 hover:opacity-80"
              color="var(--link)"
            />
          </DrawerClose>
        )}
        {children}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  );
}
function DrawerHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex flex-col gap-0.5 p-4 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center group-data-[vaul-drawer-direction=top]/drawer-content:text-center md:gap-1.5 md:text-left',
        className,
      )}
      data-slot="drawer-header"
      {...props}
    />
  );
}

function DrawerFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('mt-auto flex flex-col gap-2 p-4', className)}
      data-slot="drawer-footer"
      {...props}
    />
  );
}

function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      className={cn('text-lg font-semibold leading-none tracking-tight', className)}
      data-slot="drawer-title"
      {...props}
    />
  );
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      className={cn('text-sm text-muted-foreground', className)}
      data-slot="drawer-description"
      {...props}
    />
  );
}

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
};
