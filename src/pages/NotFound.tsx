import { Button } from "../components/ui/Button";
import { Container } from "../components/ui/Container";

export default function NotFound() {
  return (
    <Container className="py-28 text-center sm:py-36">
      <p className="text-[clamp(6rem,20vw,11rem)] font-semibold leading-none tracking-[-0.06em] text-gradient" aria-hidden>404</p>
      <h1 className="mt-4 text-3xl font-semibold text-fg">Essa página não existe</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">O link pode estar errado ou a página mudou de endereço.</p>
      <Button href="index.html" className="mt-8" arrow>Ir para o início</Button>
    </Container>
  );
}
