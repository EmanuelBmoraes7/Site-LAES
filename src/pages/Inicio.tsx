import { Hero } from "../components/home/Hero";
import { AboutLiga, DiretoriaHome, FinalCTA, Frentes, Jornada, NewsAgenda, ProjetosHome, WhyJoin } from "../components/home/Sections";

export default function Inicio() {
  return (
    <>
      <Hero />
      <WhyJoin />
      <AboutLiga />
      <Frentes />
      <Jornada />
      <ProjetosHome />
      <DiretoriaHome />
      <NewsAgenda />
      <FinalCTA />
    </>
  );
}
