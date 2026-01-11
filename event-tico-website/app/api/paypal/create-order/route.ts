import "server-only"
import { type NextRequest, NextResponse } from "next/server"

const PAYPAL_API_BASE = "https://api-m.sandbox.paypal.com"

export async function POST(request: NextRequest) {
  const { amount } = await request.json()

  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    return NextResponse.json({ error: "PayPal credentials not configured" }, { status: 500 })
  }

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64")

  const response = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${auth}`,
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: "USD",
            value: amount,
          },
        },
      ],
    }),
  })

  const data = await response.json()
  return NextResponse.json({ id: data.id })
}
