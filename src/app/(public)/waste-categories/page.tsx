import type { Metadata } from "next";
import { WasteCategoriesContent } from "@/components/categories/WasteCategoriesContent";

export const metadata: Metadata = {
  title: "Waste Categories",
  description:
    "Browse all waste categories currently available for collection through GreenCycle.",
};

export default function WasteCategoriesPage() {
  return <WasteCategoriesContent />;
}
