import "./globals.css";

export const metadata = {
  title: "AuraHealth | Book a Consultation",
  description:
    "AuraHealth Alliance patient portal — sign in and book a specialist consultation.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Loaded client-side at runtime, not at build time, so it doesn't
            require network access during `next build`. */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="font-sans antialiased bg-aura-bg text-aura-ink">{children}</body>
    </html>
  );
}
