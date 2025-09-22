"use client"

import { Tldraw, useEditor, TLEditorSnapshot, TLStoreSnapshot } from "tldraw"
import { useEffect, useCallback, useRef, useState } from "react"
import { trpc } from "@/lib/trpc"
import "tldraw/tldraw.css"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { AICommandInput } from "@/components/ai-command/ai-command-input"

function AutoSaveManager() {
  const editor = useEditor()
  const lastSnapshotRef = useRef<TLStoreSnapshot | null>(null)
  const [showSaveError, setShowSaveError] = useState(false)

  const saveDocumentMutation = trpc.document.saveDocument.useMutation({
    onSuccess: () => {
      setShowSaveError(false)
    },
    onError: () => {
      setShowSaveError(true)
    },
  })

  const saveDocument = useCallback(
    async (snapshot: TLStoreSnapshot) => {
      lastSnapshotRef.current = snapshot

      try {
        await saveDocumentMutation.mutateAsync({ snapshot })
      } catch {
        // Error handling is managed via the mutation's onError callback.
      }
    },
    [saveDocumentMutation]
  )

  useEffect(() => {
    if (!editor) return

    let timeoutId: NodeJS.Timeout

    const handleChange = () => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => {
        const snapshot = editor.store.getSnapshot()
        saveDocument(snapshot)
      }, 1000) // Debounce for 1 second
    }

    const unsubscribe = editor.store.listen(handleChange)

    return () => {
      unsubscribe()
      clearTimeout(timeoutId)
    }
  }, [editor, saveDocument])

  const handleRetry = useCallback(() => {
    if (!lastSnapshotRef.current) return

    void saveDocument(lastSnapshotRef.current)
  }, [saveDocument])

  const handleDismiss = useCallback(() => {
    setShowSaveError(false)
    saveDocumentMutation.reset()
  }, [saveDocumentMutation])

  if (!showSaveError) {
    return null
  }

  return (
    <div className="pointer-events-auto fixed bottom-4 right-4 z-50 w-full max-w-sm">
      <Alert variant="destructive">
        <AlertTitle>Failed to save changes</AlertTitle>
        <AlertDescription>
          {saveDocumentMutation.error?.message ??
            "We couldn't save your latest edits. Please try again."}
        </AlertDescription>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            size="sm"
            onClick={handleRetry}
            disabled={saveDocumentMutation.isPending}
          >
            Retry save
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleDismiss}
            disabled={saveDocumentMutation.isPending}
          >
            Dismiss
          </Button>
        </div>
      </Alert>
    </div>
  )
}

export function TldrawEditor() {
  const {
    data: documentData,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = trpc.document.getDocument.useQuery()

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center">
        <div className="text-lg">Loading editor...</div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex h-screen w-screen items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <Alert variant="destructive">
            <AlertTitle>Unable to load the document</AlertTitle>
            <AlertDescription>
              {error?.message ??
                "We ran into an issue while fetching your document. Please try again."}
            </AlertDescription>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                onClick={() => {
                  void refetch()
                }}
                size="sm"
                disabled={isFetching}
              >
                Retry
              </Button>
            </div>
          </Alert>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen w-screen">
      <Tldraw
        snapshot={
          documentData as TLEditorSnapshot | TLStoreSnapshot | undefined
        }
        persistenceKey="tldraw-editor"
      >
        <AutoSaveManager />
        <AICommandInput />
      </Tldraw>
    </div>
  )
}
