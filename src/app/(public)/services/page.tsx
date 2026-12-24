import type { Metadata } from "next";
import { ServicesContent } from "@/components/services/ServicesContent";

export const metadata: Metadata = {
  title: "Our Services",
  description:
    "Explore the waste collection and recycling services available through GreenCycle.",
};

export default function ServicesPage() {
  return <ServicesContent />;
}
