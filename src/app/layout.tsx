import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Freelango — Find Indian Freelancers Who Get You",
  description: "AI-powered marketplace connecting you with top Indian freelancers. Web Dev, Design, Video, Marketing and more.",
  keywords: "freelancers india, hire freelancers, indian freelance marketplace, web developer india",
  openGraph: {
    title: "Freelango — Find Indian Freelancers Who Get You",
    description: "AI-powered marketplace for Indian freelancers",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Cal+Sans:wght@600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <ThemeProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "#1a1a1a",
                color: "#fafafa",
                border: "1px solid #2d2d2d",
                borderRadius: "12px",
                fontSize: "0.875rem",
              },
              success: { iconTheme: { primary: "#f97316", secondary: "#fff" } },
              error:   { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
