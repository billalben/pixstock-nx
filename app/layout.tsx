import type { Metadata } from "next";
import { Work_Sans } from "next/font/google";
import Providers from "@/app/providers";
import MediaLightbox from "@/features/lightbox/components/MediaLightbox";
import { SITE_URL } from "@/config/site";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import "./globals.css";

const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-work-sans",
});

const DESCRIPTION =
  "Explore our exceptional collection of high-quality stock photos and videos powered by Pexels.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Pixstock - A large stock library",
    template: "%s | Pixstock",
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Pixstock",
    title: "Pixstock - A large stock library",
    description: DESCRIPTION,
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: "Pixstock - A large stock library",
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${workSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=t;}catch(e){}})();`,
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <Header />
          <div id="main-wrapper" className="flex flex-1 flex-col xl:ml-90">
            {children}
            <Footer />
          </div>
        </Providers>
        <MediaLightbox />
      </body>
    </html>
  );
}
