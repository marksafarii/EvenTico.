import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Calendar, MapPin, Users, Info, ChevronLeft, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useCart } from "@/hooks/use-cart"
import { useEffect, useState } from "react"
import { formatCurrency } from "@/lib/utils"
;("use client")

export default function EventPage({ params }: { params: { id: string } }) {
  const [event, setEvent] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const { addItem } = useCart()

  useEffect(() => {
    const fetchEvent = async () => {
      const supabase = createClient()
      const { data, error } = await supabase.from("events").select("*").eq("id", params.id).single()
      if (error || !data) {
        setEvent(null)
      } else {
        setEvent(data)
      }
      setLoading(false)
    }
    fetchEvent()
  }, [params.id])

  if (loading) return null
  if (!event) notFound()

  const formattedDate = new Date(event.date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })

  return (
    <div className="max-w-6xl mx-auto w-full space-y-8 animate-in fade-in duration-700">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors group"
      >
        <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
        Back to Events
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          <div className="relative aspect-video rounded-[40px] overflow-hidden glass-effect border-none shadow-2xl">
            <img
              src={event.image_url || "/placeholder.svg?height=600&width=1000&query=concert"}
              alt={event.title}
              className="object-cover w-full h-full"
            />
          </div>

          <div className="space-y-6">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-pretty leading-tight">
              {event.title}
            </h1>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-6 rounded-3xl glass-effect space-y-2">
                <Calendar className="w-6 h-6 text-primary" />
                <div className="font-semibold">Date & Time</div>
                <div className="text-sm text-muted-foreground">{formattedDate}</div>
              </div>
              <div className="p-6 rounded-3xl glass-effect space-y-2">
                <MapPin className="w-6 h-6 text-primary" />
                <div className="font-semibold">Location</div>
                <div className="text-sm text-muted-foreground">{event.location}</div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Info className="w-6 h-6 text-primary" />
                About this event
              </h2>
              <p className="text-lg leading-relaxed text-muted-foreground whitespace-pre-wrap text-pretty">
                {event.description}
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar / Booking Card */}
        <div className="space-y-6">
          <div className="sticky top-8 p-8 rounded-[40px] glass-effect space-y-8 shadow-2xl border-white/10">
            <div className="space-y-2">
              <span className="text-sm text-muted-foreground">Price per ticket</span>
              <div className="text-5xl font-extrabold tracking-tighter">{formatCurrency(Number(event.price))}</div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-primary" />
                  <span className="font-medium">Availability</span>
                </div>
                <span className="text-emerald-500 font-bold">In Stock</span>
              </div>
            </div>

            <Button
              onClick={() =>
                addItem({
                  id: event.id,
                  title: event.title,
                  price: Number(event.price),
                  image_url: event.image_url,
                  quantity: 1,
                })
              }
              className="w-full h-16 rounded-2xl text-lg font-bold shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all gap-2"
            >
              <ShoppingCart className="w-5 h-5" />
              Add to Cart
            </Button>

            <Button className="w-full h-16 rounded-2xl text-lg font-bold shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all">
              Book Tickets Now
            </Button>

            <p className="text-center text-xs text-muted-foreground px-4">
              Secure checkout. Your tickets will be delivered instantly to your account.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
