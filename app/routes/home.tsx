import type { Route } from "./+types/home";
import { Welcome } from "../welcome/welcome";
import { Hero } from "@/components/Hero";
import { Stats } from "@/components/Stats";
import { HowItWorks } from "@/components/HowItWorks";
import { ReportForm } from "@/components/ReportForm";
import { MissingListSection } from "@/components/MissingListSection";
import { Testimonials } from "@/components/Testimonials";
import { FAQ } from "@/components/FAQ";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "SOSVenezuela - Respuesta Humanitaria" },
    { name: "description", content: "Plataforma de coordinación y reporte de crisis de SOSVenezuela." },
  ];
}

export default function Home() {
  return <>
    <Hero />
    <Stats />
    <HowItWorks />
    <ReportForm />
    <MissingListSection />
    <Testimonials />
    <FAQ />
  </>;
}
