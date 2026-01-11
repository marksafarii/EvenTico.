"use client"

import { PayPalScriptProvider, PayPalButtons as PPButtons } from "@paypal/checkout-js"

interface PayPalButtonsProps {
  amount: number
  onSuccess: () => void
  onError: () => void
}

export default function PayPalButtons({ amount, onSuccess, onError }: PayPalButtonsProps) {
  const amountInDollars = (amount / 100).toFixed(2)

  return (
    <PayPalScriptProvider options={{ clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || "" }}>
      <PPButtons
        createOrder={async () => {
          const response = await fetch("/api/paypal/create-order", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              amount: amountInDollars,
            }),
          })
          const data = await response.json()
          return data.id
        }}
        onApprove={async (data) => {
          const response = await fetch("/api/paypal/capture-order", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              orderId: data.orderID,
            }),
          })
          if (response.ok) {
            onSuccess()
          } else {
            onError()
          }
        }}
        onError={onError}
      />
    </PayPalScriptProvider>
  )
}
