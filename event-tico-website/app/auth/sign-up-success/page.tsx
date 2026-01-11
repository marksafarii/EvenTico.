import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function Page() {
  return (
    <div className="flex min-h-[calc(100svh-4rem)] w-full items-center justify-center p-6 md:p-10 animate-in zoom-in duration-500">
      <div className="w-full max-w-md">
        <Card className="glass-effect border-none shadow-2xl rounded-[40px] overflow-hidden text-center p-8">
          <CardHeader className="flex flex-col items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <CheckCircle2 className="w-12 h-12" />
            </div>
            <CardTitle className="text-3xl font-bold tracking-tighter">Check your email</CardTitle>
            <CardDescription className="text-lg">
              We've sent a confirmation link to your email address. Please follow the instructions to verify your
              account.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Button
              asChild
              variant="outline"
              className="w-full h-14 rounded-2xl glass-effect hover:bg-white/5 bg-transparent"
            >
              <Link href="/auth/login">Return to Login</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
