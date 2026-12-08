import { APP_NAME } from "@buzzlidesk/shared"
import { GeistPixelCircle } from "geist/font/pixel/circle"
import type { Metadata } from "next"
import { Geist_Mono, Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME}: support that knows its limits`,
    template: `%s · ${APP_NAME}`,
  },
  description: "Customer support chat with an AI agent that knows its limits.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} ${GeistPixelCircle.variable} h-full antialiased`}
    >
      <head>
        {/* Display face (CC BY 4.0, OnlineWebFonts: credit required, see docs/DESIGN.md) */}
        <link
          rel="stylesheet"
          href="https://db.onlinewebfonts.com/c/8cb707a9b8a73f8a7403336b861c3074?family=BubbledotICG-FinePos"
        />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  )
}
