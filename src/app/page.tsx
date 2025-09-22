import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <h1 className="text-4xl font-bold text-center sm:text-left">
          tldraw Editor
        </h1>

        <p className="text-lg text-center sm:text-left text-muted-foreground">
          A collaborative drawing editor built with tldraw, tRPC, and Next.js
        </p>

        <div className="flex gap-4 items-center flex-col sm:flex-row">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link href="/editor">Start Drawing</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="w-full sm:w-auto"
          >
            <a
              href="https://tldraw.dev"
              target="_blank"
              rel="noopener noreferrer"
            >
              Learn about tldraw
            </a>
          </Button>
        </div>
      </main>
    </div>
  );
}
