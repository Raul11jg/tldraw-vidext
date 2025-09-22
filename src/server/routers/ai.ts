import { z } from "zod"
import { router, publicProcedure } from "../trpc"
import { parseNaturalLanguageCommand } from "@/lib/openai"

export const aiRouter = router({
  parseCommand: publicProcedure
    .input(
      z.object({
        command: z.string().min(1).max(500),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const parsedCommands = await parseNaturalLanguageCommand(input.command)
        return {
          success: true,
          commands: parsedCommands.commands,
        }
      } catch (error) {
        console.error("Error parsing command:", error)
        return {
          success: false,
          error:
            error instanceof Error ? error.message : "Failed to parse command",
        }
      }
    }),
})
