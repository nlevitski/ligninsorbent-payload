'use client'
// shadcn/ui Sheet (new-york-v4), adapted for UnoCSS and the site header.
import * as SheetPrimitive from '@radix-ui/react-dialog'
export const Sheet = SheetPrimitive.Root,
	SheetTrigger = SheetPrimitive.Trigger,
	SheetClose = SheetPrimitive.Close,
	SheetTitle = SheetPrimitive.Title
export function SheetContent({ children, ...props }) {
	return (
		<SheetPrimitive.Portal>
			<SheetPrimitive.Overlay className="fixed inset-0 z-40 bg-black/50" />
			<SheetPrimitive.Content
				{...props}
				data-slot="sheet-content"
				aria-describedby={undefined}
				className="sheet fixed top-0 right-0 z-50 flex flex-col overflow-y-auto"
			>
				{children}
			</SheetPrimitive.Content>
		</SheetPrimitive.Portal>
	)
}
