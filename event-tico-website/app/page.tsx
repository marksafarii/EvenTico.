import { createClient } from "@/lib/supabase/server"
import { EventCard } from "@/components/event-card"
import { Input } from "@/components/ui/input"
import { Search, Sparkles } from "lucide-react"

export default async function Page() {
  const supabase = await createClient()

  // Fetching events from Supabase
  const { data: events, error } = await supabase.from("events").select("*").order("date", { ascending: true })

  if (error) {
    console.error("[v0] Error fetching events:", error)
  }

  return (
    <div className="max-w-7xl mx-auto w-full space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-1000 ease-out">
      {/* Hero Section */}
      <section className="relative h-[400px] md:h-[500px] w-full rounded-[40px] overflow-hidden glass-effect border-none flex flex-col items-center justify-center text-center p-8 group">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-accent/20 transition-transform duration-1000 group-hover:scale-110" />
        <div className="relative z-10 space-y-6 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-effect border-white/10 text-primary text-sm font-semibold mb-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <Sparkles className="w-4 h-4" />
            Discover what's happening
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-balance animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150">
            Find Your Next <span className="text-primary italic">Experience</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground text-pretty">
            Explore and book tickets for the best concerts, festivals, and conferences worldwide.
          </p>
          <div className="relative max-w-lg mx-auto w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search for events, artists, or venues..."
              className="w-full h-14 pl-12 rounded-2xl glass-effect border-white/10 text-lg shadow-xl focus:ring-primary/50"
            />
          </div>
        </div>
      </section>

      {/* Events Grid */}
      <section className="space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Upcoming Events</h2>
          <div className="flex gap-2">
            {["All", "Concert", "Conference", "Food"].map((cat) => (
              <button
                key={cat}
                className="px-4 py-2 rounded-full glass-effect text-sm font-medium hover:bg-primary hover:text-primary-foreground transition-all duration-300"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {events?.map((event) => (
            <EventCard
              key={event.id}
              id={event.id}
              title={event.title}
              date={event.date}
              location={event.location}
              price={Number(event.price)}
              category={event.category}
              imageUrl={event.image_url}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
