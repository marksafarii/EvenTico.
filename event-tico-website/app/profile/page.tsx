import { redirect } from "next/navigation"
import { createServerClient } from "@/lib/supabase/server"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { CalendarDays, Mail, User, Ticket, CreditCard, Shield } from "lucide-react"

export default async function ProfilePage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch user's bookings
  const { data: bookings } = await supabase
    .from("bookings")
    .select(
      `
      *,
      events (
        id,
        title,
        date,
        location,
        image_url
      )
    `,
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  const upcomingBookings = bookings?.filter((b) => new Date(b.events?.date || "") > new Date()) || []
  const pastBookings = bookings?.filter((b) => new Date(b.events?.date || "") <= new Date()) || []

  return (
    <div className="min-h-screen p-6 md:p-10 animate-in fade-in duration-1000">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Profile Header */}
        <Card className="glass-effect border-none shadow-2xl rounded-[40px] overflow-hidden">
          <CardContent className="p-8 md:p-12">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <Avatar className="w-24 h-24 ring-4 ring-primary/20 shadow-xl">
                <AvatarFallback className="bg-gradient-to-br from-primary via-primary/80 to-primary/60 text-primary-foreground font-bold text-4xl">
                  {user.email?.[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-3">
                <div>
                  <h1 className="text-4xl font-bold tracking-tight">{user.user_metadata?.full_name || "Welcome"}</h1>
                  <p className="text-muted-foreground mt-1 flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    {user.email}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="glass-effect px-3 py-1">
                    <CalendarDays className="w-3 h-3 mr-1" />
                    Member since {new Date(user.created_at).toLocaleDateString()}
                  </Badge>
                  {user.email_confirmed_at && (
                    <Badge className="bg-green-500/20 text-green-600 dark:text-green-400 px-3 py-1">
                      <Shield className="w-3 h-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Content */}
        <Tabs defaultValue="bookings" className="w-full">
          <TabsList className="glass-effect w-full md:w-auto rounded-2xl p-1 h-auto">
            <TabsTrigger value="bookings" className="rounded-xl data-[state=active]:glass-effect">
              <Ticket className="w-4 h-4 mr-2" />
              My Bookings
            </TabsTrigger>
            <TabsTrigger value="account" className="rounded-xl data-[state=active]:glass-effect">
              <User className="w-4 h-4 mr-2" />
              Account
            </TabsTrigger>
            <TabsTrigger value="payment" className="rounded-xl data-[state=active]:glass-effect">
              <CreditCard className="w-4 h-4 mr-2" />
              Payment
            </TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-6 mt-6">
            {/* Upcoming Bookings */}
            <Card className="glass-effect border-none shadow-xl rounded-3xl">
              <CardHeader className="p-6">
                <CardTitle className="text-2xl">Upcoming Events</CardTitle>
                <CardDescription>Events you've booked tickets for</CardDescription>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                {upcomingBookings.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingBookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex flex-col md:flex-row gap-4 p-4 rounded-2xl glass-effect hover:bg-white/5 transition-colors"
                      >
                        <div
                          className="w-full md:w-32 h-32 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 bg-cover bg-center flex-shrink-0"
                          style={{
                            backgroundImage: booking.events?.image_url ? `url(${booking.events.image_url})` : undefined,
                          }}
                        />
                        <div className="flex-1 space-y-2">
                          <h3 className="font-bold text-lg">{booking.events?.title}</h3>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <CalendarDays className="w-4 h-4" />
                            {booking.events?.date
                              ? new Date(booking.events.date).toLocaleDateString("en-US", {
                                  weekday: "long",
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })
                              : "Date TBD"}
                          </p>
                          <p className="text-sm text-muted-foreground">{booking.events?.location}</p>
                          <div className="flex items-center gap-2 pt-2">
                            <Badge variant="outline" className="glass-effect">
                              {booking.quantity} {booking.quantity === 1 ? "ticket" : "tickets"}
                            </Badge>
                            <Badge className="bg-primary/20 text-primary">Confirmed</Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Ticket className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                    <p className="text-muted-foreground">No upcoming events yet</p>
                    <p className="text-sm text-muted-foreground mt-1">Browse events to book your first ticket!</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Past Bookings */}
            {pastBookings.length > 0 && (
              <Card className="glass-effect border-none shadow-xl rounded-3xl">
                <CardHeader className="p-6">
                  <CardTitle className="text-2xl">Past Events</CardTitle>
                  <CardDescription>Events you've attended</CardDescription>
                </CardHeader>
                <CardContent className="p-6 pt-0">
                  <div className="space-y-4">
                    {pastBookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex flex-col md:flex-row gap-4 p-4 rounded-2xl glass-effect opacity-60"
                      >
                        <div
                          className="w-full md:w-32 h-32 rounded-xl bg-gradient-to-br from-muted to-muted/50 bg-cover bg-center flex-shrink-0"
                          style={{
                            backgroundImage: booking.events?.image_url ? `url(${booking.events.image_url})` : undefined,
                          }}
                        />
                        <div className="flex-1 space-y-2">
                          <h3 className="font-bold text-lg">{booking.events?.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {booking.events?.date
                              ? new Date(booking.events.date).toLocaleDateString()
                              : "Date not available"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Account Tab */}
          <TabsContent value="account" className="space-y-6 mt-6">
            <Card className="glass-effect border-none shadow-xl rounded-3xl">
              <CardHeader className="p-6">
                <CardTitle className="text-2xl">Account Information</CardTitle>
                <CardDescription>Manage your account details</CardDescription>
              </CardHeader>
              <CardContent className="p-6 pt-0 space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold text-muted-foreground">Full Name</label>
                    <p className="text-lg font-medium">{user.user_metadata?.full_name || "Not provided"}</p>
                  </div>
                  <Separator className="opacity-20" />
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold text-muted-foreground">Email Address</label>
                    <p className="text-lg font-medium">{user.email}</p>
                  </div>
                  <Separator className="opacity-20" />
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold text-muted-foreground">User ID</label>
                    <p className="text-sm font-mono opacity-60">{user.id}</p>
                  </div>
                  <Separator className="opacity-20" />
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold text-muted-foreground">Account Status</label>
                    <Badge className="w-fit bg-green-500/20 text-green-600 dark:text-green-400">Active</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment Tab */}
          <TabsContent value="payment" className="space-y-6 mt-6">
            <Card className="glass-effect border-none shadow-xl rounded-3xl">
              <CardHeader className="p-6">
                <CardTitle className="text-2xl">Payment Methods</CardTitle>
                <CardDescription>Manage your payment information</CardDescription>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <div className="text-center py-12">
                  <CreditCard className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                  <p className="text-muted-foreground">No payment methods saved</p>
                  <p className="text-sm text-muted-foreground mt-1">Add a payment method during checkout</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
