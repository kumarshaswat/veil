import { Button, Container } from "@/components/ui";

export default function NotFound() {
  return (
    <Container className="py-40 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-4 text-5xl font-semibold tracking-tight">
        This page was <span className="rounded bg-black px-2 text-black">redacted</span>.
      </h1>
      <p className="mt-4 text-muted">Or it never existed. Hard to say.</p>
      <Button href="/" className="mt-10">Back home</Button>
    </Container>
  );
}
