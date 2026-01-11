"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useCart } from "@/hooks/use-cart"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Mail, ArrowLeft, CheckCircle2, Phone } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { triggerStkPush, queryStkStatus } from "@/lib/actions/mpesa"
import { formatCurrency } from "@/lib/utils"

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart()
  const [isProcessing, setIsProcessing] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [stkStatus, setStkStatus] = useState<"idle" | "pending" | "verifying" | "success">("idle")
  const [countdown, setCountdown] = useState(0)
  const [phone, setPhone] = useState("")
  const [checkoutRequestId, setCheckoutRequestId] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    let pollingInterval: NodeJS.Timeout

    if (stkStatus === "pending" && checkoutRequestId) {
      const timer = setTimeout(() => {
        setStkStatus("verifying")
      }, 30000)

      return () => clearTimeout(timer)
    }

    if (stkStatus === "verifying" && checkoutRequestId) {
      pollingInterval = setInterval(async () => {
        const result = await queryStkStatus(checkoutRequestId)

        if (result.success) {
          clearInterval(pollingInterval)
          setStkStatus("success")
          setIsProcessing(false)
          setIsSuccess(true)
          clearCart()
          toast.success("M-Pesa payment verified!")
        } else if (!result.pending) {
          clearInterval(pollingInterval)
          setStkStatus("idle")
          setIsProcessing(false)
          setErrorMessage(result.message)
          toast.error(result.message)
        }
      }, 5000)
    }

    return () => clearInterval(pollingInterval)
  }, [stkStatus, checkoutRequestId, clearCart])

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)
    setIsProcessing(true)

    const result = await triggerStkPush(phone, totalPrice())

    if (result.success) {
      setCheckoutRequestId(result.checkoutRequestId)
      setStkStatus("pending")
      setCountdown(60)
      toast.info(result.message)
    } else {
      setIsProcessing(false)
      setErrorMessage(result.message)
      toast.error(result.message)
    }
  }

  if (isSuccess) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-8 animate-in zoom-in duration-500">
        <div className="w-24 h-24 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto ring-8 ring-emerald-500/10">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <div className="space-y-4">
          <h1 className="text-4xl font-extrabold tracking-tight">Booking Confirmed!</h1>
          <p className="text-muted-foreground text-lg">
            Thank you for your purchase. A confirmation email with your tickets has been sent to your inbox.
          </p>
        </div>
        <Button asChild className="h-14 rounded-2xl w-full text-lg font-bold">
          <Link href="/tickets">View My Tickets</Link>
        </Button>
      </div>
    )
  }

  if (stkStatus === "pending" || stkStatus === "verifying") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md">
        <Card className="max-w-md w-full glass-effect border-none shadow-2xl p-8 text-center space-y-6">
          <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto animate-pulse">
            <Phone className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">
              {stkStatus === "pending" ? "Awaiting M-Pesa PIN" : "Verifying Payment"}
            </h2>
            <p className="text-muted-foreground">
              {stkStatus === "pending"
                ? "Please check your phone and enter your PIN."
                : "Contacting Safaricom to verify your transaction..."}
            </p>
          </div>
          {stkStatus === "pending" && (
            <div className="text-4xl font-mono font-bold text-primary">00:{countdown.toString().padStart(2, "0")}</div>
          )}
        </Card>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-6">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <Button asChild variant="outline">
          <Link href="/">Browse Events</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Shopping
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          {errorMessage && (
            <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium animate-in slide-in-from-top-2">
              Payment Error: {errorMessage}
            </div>
          )}
          <Card className="glass-effect border-none shadow-2xl rounded-[32px]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="w-5 h-5 text-emerald-500" />
                M-Pesa Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <form id="payment-form" onSubmit={handlePayment} className="space-y-4">
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="space-y-2">
                    <Label>M-Pesa Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="2547..."
                        required
                        className="h-12 rounded-xl pl-10"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Enter your M-Pesa registered number (starting with 254).
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Email for Tickets</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input type="email" placeholder="you@example.com" required className="h-12 rounded-xl pl-10" />
                    </div>
                  </div>
                  <Button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full h-14 rounded-2xl text-lg font-bold gap-2"
                  >
                    {isProcessing ? "Processing..." : `Pay ${formatCurrency(totalPrice())}`}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            Secure M-Pesa Payment
          </div>
        </div>

        <div className="space-y-6">
          <Card className="glass-effect border-none shadow-xl rounded-[32px] bg-primary/5">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <div className="flex flex-col">
                    <span className="font-bold">{item.title}</span>
                    <span className="text-muted-foreground">Qty: {item.quantity}</span>
                  </div>
                  <span className="font-bold">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="border-t border-white/10 pt-4 flex justify-between items-center text-xl font-extrabold">
                <span>Total</span>
                <span className="text-primary">{formatCurrency(totalPrice())}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
