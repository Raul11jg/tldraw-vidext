import { router } from "./trpc"
import { documentRouter } from "./routers/document"
import { aiRouter } from "./routers/ai"

export const appRouter = router({
  document: documentRouter,
  ai: aiRouter,
})

export type AppRouter = typeof appRouter
