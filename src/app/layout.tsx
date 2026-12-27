import type { Metadata } from "next";
import { Geist, Google_Sans_Flex } from "next/font/google";
import { Toaster } from "sonner";
import { EcoMateChatbot } from "@/components/ai/EcoMateChatbot";
import { EcoMateProvider } from "@/components/ai/EcoMateProvider";
import "./globals.css";
import { cn } from "@/lib/utils";

const googleSans = Google_Sans_Flex({
  variable: "--font-google-sans",
  subsets: ["latin"],
  display: "swap",
});

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: {
    default: "GreenCycle | Smart Waste Collection & Recycling",
    template: "%s | GreenCycle",
  },
  description:
    "GreenCycle is a smart waste collection and recycling platform connecting households and businesses with reliable collection and responsible recycling.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", googleSans.variable, "font-sans", geist.variable)}
    >
      <body className="flex min-h-full flex-col bg-surface font-sans text-ink">
        <EcoMateProvider>
          {children}
          <EcoMateChatbot />
          <Toaster position="top-center" richColors closeButton />
        </EcoMateProvider>
      </body>
    </html>
  );
}
