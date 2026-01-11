export interface Product {
  id: string
  name: string
  description: string
  priceInCents: number
  image?: string
}

export const PRODUCTS: Product[] = [
  {
    id: "event-ticket-1",
    name: "Concert Ticket",
    description: "Premium event ticket",
    priceInCents: 500000, // 5000 KSh
  },
  {
    id: "event-ticket-2",
    name: "Festival Pass",
    description: "Full day festival access",
    priceInCents: 500000, // 5000 KSh
  },
]
