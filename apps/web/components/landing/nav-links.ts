export type NavLink = { label: string; href: string }

export const NAV_LINKS: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Product", href: "#product" },
  { label: "Case Studies", href: "#case-studies" },
  { label: "Contact", href: "#contact" },
]

export const ACTIVE_HREF = "/"
