import type { Metadata } from "next";
import GrowthRetainerPage from "@/components/GrowthRetainerPage";

export const metadata: Metadata = {
  title: {
    absolute: "Growth Retainer Agreement | Catalyst Digital Solutions",
  },
  description:
    "Reference copy of the Growth Retainer Agreement between Catalyst Digital Solutions and Atara Mechanical, Inc.",
  alternates: {
    canonical:
      "https://terms.catalyst-digital-solutions.com/atara/growth-retainer",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function AtaraGrowthRetainerPage() {
  return <GrowthRetainerPage />;
}
