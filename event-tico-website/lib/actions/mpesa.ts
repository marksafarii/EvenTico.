"use server"

/**
 * Triggers a real M-Pesa STK Push via Safaricom Daraja API.
 * Requires MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET, MPESA_SHORTCODE, and MPESA_PASSKEY
 * to be set in the project environment variables.
 */
export async function triggerStkPush(phoneNumber: string, amount: number) {
  try {
    // [v0] Validating phone number format (expects 254...)
    const cleanPhone = phoneNumber.replace(/\D/g, "")
    if (!cleanPhone.startsWith("254") || cleanPhone.length !== 12) {
      return { success: false, message: "Invalid phone number. Use 254..." }
    }

    const consumerKey = process.env.MPESA_CONSUMER_KEY
    const consumerSecret = process.env.MPESA_CONSUMER_SECRET

    if (!consumerKey || !consumerSecret) {
      console.error("[v0] Missing M-Pesa credentials in environment variables")
      return { success: false, message: "Payment system is currently being configured. Please try again later." }
    }

    // 1. Generate Access Token
    const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64")
    const authResponse = await fetch(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      {
        headers: { Authorization: `Basic ${auth}` },
      },
    )
    const { access_token } = await authResponse.json()

    // 2. Prepare STK Push
    const shortCode = "174379" // Sandbox Shortcode
    const passkey = "bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919" // Sandbox Passkey
    const timestamp = new Date()
      .toISOString()
      .replace(/[-:T.Z]/g, "")
      .slice(0, 14)
    const password = Buffer.from(`${shortCode}${passkey}${timestamp}`).toString("base64")

    const response = await fetch("https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        BusinessShortCode: shortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: Math.round(amount),
        PartyA: cleanPhone,
        PartyB: shortCode,
        PhoneNumber: cleanPhone,
        CallBackURL: "https://your-domain.com/api/mpesa-callback", // Replace with your real callback URL
        AccountReference: "EventTicoTickets",
        TransactionDesc: "Payment for event tickets",
      }),
    })

    const data = await response.json()

    if (data.ResponseCode === "0") {
      return {
        success: true,
        message: "STK Push initiated successfully. Please check your phone for the PIN prompt.",
        checkoutRequestId: data.CheckoutRequestID,
      }
    } else {
      return { success: false, message: data.CustomerMessage || "Failed to initiate payment." }
    }
  } catch (error) {
    console.error("[v0] M-Pesa Error:", error)
    return { success: false, message: "An error occurred while connecting to M-Pesa." }
  }
}

/**
 * Queries the status of an M-Pesa STK Push.
 */
export async function queryStkStatus(checkoutRequestId: string) {
  try {
    const consumerKey = process.env.MPESA_CONSUMER_KEY
    const consumerSecret = process.env.MPESA_CONSUMER_SECRET

    if (!consumerKey || !consumerSecret) {
      return { success: false, message: "Credentials missing" }
    }

    const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64")
    const authResponse = await fetch(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      { headers: { Authorization: `Basic ${auth}` } },
    )
    const { access_token } = await authResponse.json()

    const shortCode = "174379"
    const passkey = "bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919"
    const timestamp = new Date()
      .toISOString()
      .replace(/[-:T.Z]/g, "")
      .slice(0, 14)
    const password = Buffer.from(`${shortCode}${passkey}${timestamp}`).toString("base64")

    const response = await fetch("https://sandbox.safaricom.co.ke/mpesa/stkpushquery/v1/query", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        BusinessShortCode: shortCode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestId,
      }),
    })

    const data = await response.json()

    // ResultCode "0" means success, anything else is a failure or pending
    if (data.ResultCode === "0") {
      return { success: true, message: "Payment verified successfully!" }
    } else if (data.errorCode) {
      // Still processing
      return { success: false, pending: true }
    } else {
      return { success: false, message: data.ResultDesc || "Payment failed or cancelled." }
    }
  } catch (error) {
    return { success: false, message: "Verification failed" }
  }
}
