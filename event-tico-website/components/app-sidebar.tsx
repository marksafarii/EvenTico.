"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Home, Search, Ticket, User, LogOut, PlusCircle, LogIn } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
} from "@/components/ui/sidebar"
import { ModeToggle } from "@/components/mode-toggle"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { createClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"
import type { User as SupabaseUser } from "@supabase/supabase-js"

const items = [
  { title: "Home", url: "/", icon: Home },
  { title: "Discover", url: "/events", icon: Search },
  { title: "My Tickets", url: "/tickets", icon: Ticket },
  { title: "Create Event", url: "/events/new", icon: PlusCircle },
]

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }

    getUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <Sidebar
      variant="floating"
      collapsible="icon"
      className="glass-effect border-none m-4 h-[calc(100svh-2rem)] rounded-3xl shadow-2xl transition-all duration-500"
    >
      <SidebarHeader className="p-6">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl shadow-lg transition-transform group-hover:scale-110">
            E
          </div>
          <span className="text-2xl font-bold tracking-tight group-data-[collapsible=icon]:hidden">EventTico</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-6 text-xs uppercase tracking-widest opacity-50 font-semibold group-data-[collapsible=icon]:hidden">
            Menu
          </SidebarGroupLabel>
          <SidebarMenu className="px-3">
            {items.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.url}
                  className="rounded-xl h-11 transition-all hover:bg-white/10"
                >
                  <Link href={item.url}>
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 flex flex-col gap-4">
        {/* <CHANGE> Enhanced user authentication section with profile display */}
        {!loading && !user ? (
          <div className="flex flex-col gap-2 px-2 group-data-[collapsible=icon]:px-0">
            <SidebarMenuButton
              asChild
              className="rounded-xl glass-effect h-11 hover:bg-primary hover:text-primary-foreground group-data-[collapsible=icon]:justify-center"
            >
              <Link href="/auth/login">
                <LogIn className="w-5 h-5" />
                <span className="font-medium group-data-[collapsible=icon]:hidden">Login</span>
              </Link>
            </SidebarMenuButton>
          </div>
        ) : !loading && user ? (
          <div className="flex flex-col gap-3">
            {/* <CHANGE> Profile display section with avatar */}
            <Link
              href="/profile"
              className="flex items-center gap-3 px-3 py-3 rounded-2xl glass-effect hover:bg-white/5 transition-colors group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2"
            >
              <Avatar className="w-10 h-10 shrink-0 ring-2 ring-primary/20">
                <AvatarFallback className="bg-gradient-to-br from-primary to-primary/60 text-primary-foreground font-bold text-sm">
                  {user.email?.[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col overflow-hidden group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-bold truncate">{user.user_metadata?.full_name || "Your Account"}</span>
                <span className="text-xs opacity-60 truncate">{user.email}</span>
              </div>
            </Link>

            {/* <CHANGE> Sign out button with destructive styling */}
            <SidebarMenuButton
              onClick={handleSignOut}
              className="rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10 h-10 group-data-[collapsible=icon]:justify-center"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium group-data-[collapsible=icon]:hidden">Sign Out</span>
            </SidebarMenuButton>
          </div>
        ) : null}

        {/* <CHANGE> Theme toggle repositioned */}
        <div className="flex items-center justify-center px-2 group-data-[collapsible=icon]:px-0">
          <ModeToggle />
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
