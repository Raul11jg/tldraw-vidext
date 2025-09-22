"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { trpc } from "@/lib/trpc"
import { useEditor } from "tldraw"
import { CommandExecutor, CommandResult } from "@/lib/command-executor"

export function AICommandInput() {
  const [command, setCommand] = useState("")
  const [isExpanded, setIsExpanded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const editor = useEditor()

  const parseCommandMutation = trpc.ai.parseCommand.useMutation({
    onSuccess: (result) => {
      if (result.success && "commands" in result && result.commands && editor) {
        const executor = new CommandExecutor(editor)
        const results: CommandResult[] = []
        const errors: string[] = []
        let successCount = 0

        // Execute all commands in sequence and collect results
        for (const command of result.commands) {
          const commandResult = executor.executeCommand(command)
          results.push(commandResult)

          if (commandResult.success) {
            successCount++
          } else {
            errors.push(commandResult.error || "Unknown error")
            console.error("Command failed:", commandResult.error)
          }
        }

        // Provide user feedback based on results
        if (successCount === result.commands.length) {
          // All commands succeeded
          setCommand("")
          setError(null)
          setIsExpanded(false)
        } else if (successCount > 0) {
          // Partial success - some commands worked
          setError(
            `Completed ${successCount} of ${result.commands.length} commands. Errors: ${errors.join(", ")}`
          )
        } else {
          // Total failure
          setError(`Failed to execute commands: ${errors.join(", ")}`)
        }
      } else if (!result.success && "error" in result) {
        setError(result.error || "Failed to parse the command.")
      } else {
        setError("Failed to parse the command.")
      }
    },
    onError: (error) => {
      setError(
        error.message || "An error occurred while processing the command."
      )
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!command.trim()) return

    setError(null)
    parseCommandMutation.mutate({ command: command.trim() })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
    if (e.key === "Escape") {
      setIsExpanded(false)
      setCommand("")
      setError(null)
    }
  }

  if (!isExpanded) {
    return (
      <div className="fixed top-1/2 left-4 -translate-y-1/2 z-50">
        <Button
          onClick={() => setIsExpanded(true)}
          variant="outline"
          size="sm"
          className="bg-white/90 backdrop-blur-sm shadow-lg hover:bg-white/95"
        >
          AI Command
        </Button>
      </div>
    )
  }

  return (
    <div className="fixed top-1/2 left-4 -translate-y-1/2 z-50 w-80">
      <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-lg border p-4">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="ai-command"
              className="text-sm font-medium text-gray-700 block mb-1"
            >
              AI Command
            </label>
            <input
              id="ai-command"
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g., Create a red rectangle in the center"
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
              disabled={parseCommandMutation.isPending}
            />
          </div>

          <div className="flex gap-2">
            <Button
              type="submit"
              size="sm"
              disabled={!command.trim() || parseCommandMutation.isPending}
              className="flex-1"
            >
              {parseCommandMutation.isPending ? "Processing..." : "Execute"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setIsExpanded(false)
                setCommand("")
                setError(null)
              }}
            >
              Cancel
            </Button>
          </div>
        </form>

        {error && (
          <Alert variant="destructive" className="mt-3">
            <AlertDescription className="text-sm">{error}</AlertDescription>
          </Alert>
        )}

        <div className="mt-3 text-xs text-gray-500">
          <div className="font-medium mb-1">Examples:</div>
          <div>• &quot;Create a red rectangle&quot;</div>
          <div>• &quot;Draw 3 blue circles&quot;</div>
          <div>• &quot;Make a flowchart with 4 boxes&quot;</div>
          <div className="mt-1 text-gray-400">
            Press Esc to close • Powered by GPT-4
          </div>
        </div>
      </div>
    </div>
  )
}
