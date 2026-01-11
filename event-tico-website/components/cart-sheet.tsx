"use client"

import { ShoppingCart, Trash2, CreditCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet"
import { useCart } from "@/hooks/use-cart"
import { Separator } from "@/components/ui/separator"
import Link from "next/link"
import { formatCurrency } from "@/lib/utils"

export function CartSheet() {
  const { items, removeItem, totalPrice, totalItems } = useCart()

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative glass-effect rounded-xl">
          <ShoppingCart className="w-5 h-5" />
          {totalItems() > 0 && (
            <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-in zoom-in">
              {totalItems()}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="glass-effect border-none flex flex-col w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="text-2xl font-bold tracking-tight">Your Cart</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto py-6 space-y-6">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full space-y-4 text-center opacity-50">
              <ShoppingCart className="w-12 h-12" />
              <p className="text-lg">Your cart is empty</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex gap-4 p-4 rounded-2xl glass-effect bg-white/5 border border-white/5">
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                  <img
                    src={item.image_url || "/placeholder.svg"}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <h4 className="font-bold truncate">{item.title}</h4>
                  <div className="text-sm text-muted-foreground">Qty: {item.quantity}</div>
                  <div className="font-bold text-primary">{formatCurrency(item.price)}</div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeItem(item.id)}
                  className="text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <SheetFooter className="flex-col gap-4">
            <Separator className="bg-white/10" />
            <div className="flex items-center justify-between text-lg font-bold">
              <span>Total</span>
              <span>{formatCurrency(totalPrice())}</span>
            </div>
            <Button asChild className="w-full h-14 rounded-2xl text-lg font-bold gap-2">
              <Link href="/checkout">
                <CreditCard className="w-5 h-5" />
                Checkout Now
              </Link>
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}
