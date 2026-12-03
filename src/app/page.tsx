import { IntroProvider } from "@/components/IntroProvider";
import Intro from "@/components/Intro";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Families from "@/components/Families";
import Countdown from "@/components/Countdown";
import Celebration from "@/components/Celebration";
import Rsvp from "@/components/Rsvp";
import Footer from "@/components/Footer";
import ScrollReveals from "@/components/ScrollReveals";
import FlowerField from "@/components/FlowerField";

export default function Home() {
  return (
    <IntroProvider>
      <Intro />
      <Navbar />
      <main className="relative z-[1]">
        <Hero />
        <Families />
        <Countdown />
        <Celebration />
        <Rsvp />
      </main>
      <Footer />
      <ScrollReveals />
      <FlowerField />
    </IntroProvider>
  );
}
