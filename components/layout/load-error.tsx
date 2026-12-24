import { CloudOff } from "lucide-react";

import { Button, Card } from "@webdevmario/pack-play/ui";

/** Shown where the Pokémon would be when they don't load. */
function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <Card variant="raised" padding="lg" className="mb-6 text-center">
      <div role="alert">
        <CloudOff aria-hidden className="mx-auto mb-3 h-8 w-8 text-warning" />
        <p className="mb-4 text-text">The Pokémon didn&apos;t load. Check your connection and try again.</p>
      </div>
      <Button variant="primary" onClick={onRetry}>
        Try again
      </Button>
    </Card>
  );
}

export default LoadError;
