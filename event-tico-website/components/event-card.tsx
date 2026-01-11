import Link from "next/link"
import { Calendar, MapPin, Ticket } from "lucide-react"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/lib/utils"

interface EventCardProps {
  id: string
  title: string
  date: string
  location: string
  price: number
  category: string
  imageUrl: string
}

export function EventCard({ id, title, date, location, price, category, imageUrl }: EventCardProps) {
  const formattedDate = new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })

  return (
    <Link href={`/events/${id}`} className="group">
      <Card className="glass-effect border-none overflow-hidden h-full rounded-3xl transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl active:scale-[0.98]">
        <div className="relative aspect-video overflow-hidden">
          <img
            src={imageUrl || "/placeholder.svg?height=400&width=600&query=event"}
            alt={title}
            className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <Badge className="absolute top-4 right-4 bg-white/20 backdrop-blur-md border-white/20 text-white font-medium px-3 py-1 rounded-full">
            {category}
          </Badge>
        </div>
        <CardHeader className="p-5 pb-2">
          <h3 className="text-xl font-bold tracking-tight text-balance group-hover:text-primary transition-colors">
            {title}
          </h3>
        </CardHeader>
        <CardContent className="p-5 pt-0 space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span className="truncate">{location}</span>
          </div>
        </CardContent>
        <CardFooter className="p-5 pt-0 border-t border-white/5 mt-auto flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground">Price</span>
            <span className="text-lg font-bold">{formatCurrency(price)}</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
            <Ticket className="w-5 h-5" />
          </div>
        </CardFooter>
      </Card>
    </Link>
  )
}
