import { z } from "zod";
import { router, publicProcedure } from "../trpc";
import type { TLStoreSnapshot } from "tldraw";

// In-memory storage for the document
let documentStore: TLStoreSnapshot | null = null;

export const documentRouter = router({
  getDocument: publicProcedure.query(() => {
    return documentStore;
  }),

  saveDocument: publicProcedure
    .input(
      z.object({
        snapshot: z.any(), // tldraw snapshot - using z.any() for complex nested objects while maintaining runtime safety
      }),
    )
    .mutation(({ input }) => {
      documentStore = input.snapshot as TLStoreSnapshot;
      return { success: true };
    }),
});
