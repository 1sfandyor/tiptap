"use client"

import type { Editor } from "@tiptap/react"
import { BoldToolbar } from "../toolbars/bold"
import { ItalicToolbar } from "../toolbars/italic"
import { UnderlineToolbar } from "../toolbars/underline"
import { LinkToolbar } from "../toolbars/link"
import { ColorHighlightToolbar } from "../toolbars/color-and-highlight"
import { ToolbarProvider } from "../toolbars/toolbar-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { useMediaQuery } from "@/hooks/use-media-querry"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { HeadingsToolbar } from "../toolbars/headings"
import { BulletListToolbar } from "../toolbars/bullet-list"
import { OrderedListToolbar } from "../toolbars/ordered-list"
import { ImagePlaceholderToolbar } from "../toolbars/image-placeholder-toolbar"
import { AlignmentTooolbar } from "../toolbars/alignment"
import { BlockquoteToolbar } from "../toolbars/blockquote"
import { useEffect, useState } from "react"

export function FloatingToolbar({ editor }: { editor: Editor | null }) {
  const isMobile = useMediaQuery("(max-width: 640px)")
  const [showToolbar, setShowToolbar] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0 })

  useEffect(() => {
    if (!editor || !isMobile) {
      setShowToolbar(false)
      return
    }

    const updateToolbar = () => {
      const { selection } = editor.state
      const { from, to } = selection

      // Show toolbar when there's a selection or editor is focused
      const shouldShow = editor.isEditable && editor.isFocused && (from !== to || editor.isFocused)
      setShowToolbar(shouldShow)

      if (shouldShow) {
        // Position toolbar at bottom of viewport for mobile
        setPosition({
          top: window.innerHeight - 60,
          left: 0,
        })
      }
    }

    editor.on("selectionUpdate", updateToolbar)
    editor.on("focus", updateToolbar)
    editor.on("blur", () => {
      // Delay hiding to allow toolbar clicks
      setTimeout(() => {
        if (!editor.isFocused) {
          setShowToolbar(false)
        }
      }, 200)
    })

    return () => {
      editor.off("selectionUpdate", updateToolbar)
      editor.off("focus", updateToolbar)
      editor.off("blur")
    }
  }, [editor, isMobile])

  // Prevent default context menu on mobile
  useEffect(() => {
    if (!editor?.options.element || !isMobile) return

    const handleContextMenu = (e: Event) => {
      e.preventDefault()
    }

    const el = editor.options.element
    const target: HTMLElement | null =
      el instanceof HTMLElement ? el : typeof el === "object" && "mount" in el ? (el as { mount: HTMLElement }).mount : null

    if (!target) return

    target.addEventListener("contextmenu", handleContextMenu)

    return () => target.removeEventListener("contextmenu", handleContextMenu)
  }, [editor, isMobile])

  if (!editor || !isMobile || !showToolbar) return null

  return (
    <TooltipProvider>
      <div
        className="fixed bottom-0 left-0 right-0 z-50 w-full shadow-lg border-t rounded-t-sm bg-background"
        style={{
          top: `${position.top}px`,
        }}
      >
        <ToolbarProvider editor={editor}>
          <ScrollArea className="h-fit py-0.5 w-full">
            <div className="flex items-center px-2 gap-0.5">
              <div className="flex items-center gap-0.5 p-1">
                {/* Primary formatting */}
                <BoldToolbar />
                <ItalicToolbar />
                <UnderlineToolbar />
                <Separator orientation="vertical" className="h-6 mx-1" />

                {/* Structure controls */}
                <HeadingsToolbar />
                <BulletListToolbar />
                <OrderedListToolbar />
                <Separator orientation="vertical" className="h-6 mx-1" />

                {/* Rich formatting */}
                <ColorHighlightToolbar />
                <LinkToolbar />
                <ImagePlaceholderToolbar />
                <Separator orientation="vertical" className="h-6 mx-1" />

                {/* Additional controls */}
                <AlignmentTooolbar />
                <BlockquoteToolbar />
              </div>
            </div>
            <ScrollBar className="h-0.5" orientation="horizontal" />
          </ScrollArea>
        </ToolbarProvider>
      </div>
    </TooltipProvider>
  )
}
