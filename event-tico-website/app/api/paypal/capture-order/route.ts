import "server-only"
import { type NextRequest, NextResponse } from "next/server"

const PAYPAL_API_BASE = "https://api-m.sandbox.paypal.com"

export async function POST(request: NextRequest) {
  const { orderId } = await request.json()

  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    return NextResponse.json({ error: "PayPal credentials not configured" }, { status: 500 })
  }

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64")

  const response = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders/${orderId}/capture`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${auth}`,
    },
  })

  const data = await response.json()

  if (response.ok) {
    return NextResponse.json({ success: true, data })
  } else {
    return NextResponse.json({ success: false, error: data }, { status: 400 })
  }
}
