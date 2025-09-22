import { Editor, createShapeId, TLShapeId } from "tldraw"
import { ParsedCommand } from "./openai"

export interface CommandResult {
  success: boolean
  error?: string
  shapeId?: TLShapeId
}

export class CommandExecutor {
  constructor(private editor: Editor) {}

  executeCommand(command: ParsedCommand): CommandResult {
    try {
      switch (command.action) {
        case "create":
          return this.executeCreateCommand(command)
        case "modify":
          return this.executeModifyCommand(command)
        case "move":
          return this.executeMoveCommand(command)
        case "duplicate":
          return this.executeDuplicateCommand()
        case "delete":
          return this.executeDeleteCommand()
        default:
          return { success: false, error: "Unknown command action" }
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  private executeCreateCommand(command: ParsedCommand): CommandResult {
    if (!command.shape) {
      return { success: false, error: "No shape specified" }
    }

    const shapeId = createShapeId()
    const position = this.getPosition(command.position)
    const color = this.normalizeColor(command.color || "black")
    const size = this.getSize(command.size)

    try {
      switch (command.shape) {
        case "rectangle":
        case "square":
          this.editor.createShapes([
            {
              id: shapeId,
              type: "geo",
              x: position.x,
              y: position.y,
              props: {
                geo: "rectangle",
                color: color,
                w: command.shape === "square" ? size.width : size.width,
                h: command.shape === "square" ? size.width : size.height,
                ...(command.text && { text: command.text }),
              },
            },
          ])
          break

        case "circle":
        case "oval":
          this.editor.createShapes([
            {
              id: shapeId,
              type: "geo",
              x: position.x,
              y: position.y,
              props: {
                geo: "ellipse",
                color: color,
                w: command.shape === "circle" ? size.width : size.width,
                h: command.shape === "circle" ? size.width : size.height,
                ...(command.text && { text: command.text }),
              },
            },
          ])
          break

        case "triangle":
          this.editor.createShapes([
            {
              id: shapeId,
              type: "geo",
              x: position.x,
              y: position.y,
              props: {
                geo: "triangle",
                color: color,
                w: size.width,
                h: size.height,
              },
            },
          ])
          // Create separate text if provided
          if (command.text) {
            this.createCompanionText(command.text, position, color, 25)
          }
          break

        case "diamond":
          this.editor.createShapes([
            {
              id: shapeId,
              type: "geo",
              x: position.x,
              y: position.y,
              props: {
                geo: "diamond",
                color: color,
                w: size.width,
                h: size.height,
              },
            },
          ])
          // Create separate text if provided
          if (command.text) {
            this.createCompanionText(command.text, position, color, 25)
          }
          break

        case "star":
          this.editor.createShapes([
            {
              id: shapeId,
              type: "geo",
              x: position.x,
              y: position.y,
              props: {
                geo: "star",
                color: color,
                w: size.width,
                h: size.height,
              },
            },
          ])
          // Create separate text if provided
          if (command.text) {
            this.createCompanionText(command.text, position, color, 25)
          }
          break

        case "hexagon":
          this.editor.createShapes([
            {
              id: shapeId,
              type: "geo",
              x: position.x,
              y: position.y,
              props: {
                geo: "hexagon",
                color: color,
                w: size.width,
                h: size.height,
              },
            },
          ])
          // Create separate text if provided
          if (command.text) {
            this.createCompanionText(command.text, position, color, 25)
          }
          break

        case "pentagon":
          this.editor.createShapes([
            {
              id: shapeId,
              type: "geo",
              x: position.x,
              y: position.y,
              props: {
                geo: "pentagon",
                color: color,
                w: size.width,
                h: size.height,
              },
            },
          ])
          // Create separate text if provided
          if (command.text) {
            this.createCompanionText(command.text, position, color, 25)
          }
          break

        case "cloud":
          this.editor.createShapes([
            {
              id: shapeId,
              type: "geo",
              x: position.x,
              y: position.y,
              props: {
                geo: "cloud",
                color: color,
                w: size.width,
                h: size.height,
                ...(command.text && { text: command.text }),
              },
            },
          ])
          break

        case "heart":
          this.editor.createShapes([
            {
              id: shapeId,
              type: "geo",
              x: position.x,
              y: position.y,
              props: {
                geo: "heart",
                color: color,
                w: size.width,
                h: size.height,
              },
            },
          ])
          break

        case "line":
          this.editor.createShapes([
            {
              id: shapeId,
              type: "line",
              x: position.x,
              y: position.y,
              props: {
                color: color,
                size: "m",
                points: {
                  a1: { id: "a1", index: "a1", x: 0, y: 0 },
                  a2: { id: "a2", index: "a2", x: size.width, y: 0 },
                },
              },
            },
          ])
          break

        case "arrow":
          this.editor.createShapes([
            {
              id: shapeId,
              type: "arrow",
              x: position.x,
              y: position.y,
              props: {
                color: color,
                size: "m",
                start: { x: 0, y: 0 },
                end: { x: size.width, y: 0 },
                arrowheadStart: "none",
                arrowheadEnd: "arrow",
              },
            },
          ])
          break

        case "connector":
          this.editor.createShapes([
            {
              id: shapeId,
              type: "line",
              x: position.x,
              y: position.y,
              props: {
                color: color,
                size: "m",
                spline: "cubic",
                points: {
                  a1: { id: "a1", index: "a1", x: 0, y: 0 },
                  a2: { id: "a2", index: "a2", x: size.width, y: 0 },
                },
              },
            },
          ])
          break

        case "text":
          return this.createTextWithFallback(
            shapeId,
            position,
            color,
            command.text
          )

        case "frame":
          this.editor.createShapes([
            {
              id: shapeId,
              type: "frame",
              x: position.x,
              y: position.y,
              props: {
                w: size.width || 200,
                h: size.height || 150,
                name: command.text || "Frame",
              },
            },
          ])
          break

        case "speech-bubble":
          // Fallback to cloud shape with text for speech bubble
          this.editor.createShapes([
            {
              id: shapeId,
              type: "geo",
              x: position.x,
              y: position.y,
              props: {
                geo: "cloud",
                color: color,
                w: size.width,
                h: size.height,
                text: command.text || "...",
              },
            },
          ])
          break

        default:
          return {
            success: false,
            error: `Unsupported shape type: ${command.shape}`,
          }
      }

      this.editor.select(shapeId)
      return { success: true, shapeId }
    } catch (error) {
      console.error("Error creating shape:", error)
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to create shape",
      }
    }
  }

  private createTextWithFallback(
    shapeId: TLShapeId,
    position: { x: number; y: number },
    color: string,
    text?: string
  ): CommandResult {
    const textContent = text || "Text"

    // Strategy 1: Try creating text shape directly with all props
    try {
      this.editor.createShapes([
        {
          id: shapeId,
          type: "text",
          x: position.x,
          y: position.y,
          props: {
            text: textContent,
            color: color,
            size: "m",
          },
        },
      ])
      this.editor.select(shapeId)
      return { success: true, shapeId }
    } catch (error) {
      console.warn("Strategy 1 failed, trying strategy 2:", error)
    }

    // Strategy 2: Try basic creation then update
    try {
      this.editor.createShape({
        id: shapeId,
        type: "text",
        x: position.x,
        y: position.y,
      })

      this.editor.updateShape({
        id: shapeId,
        type: "text",
        props: {
          text: textContent,
        },
      })
      this.editor.select(shapeId)
      return { success: true, shapeId }
    } catch (error) {
      console.warn("Strategy 2 failed, trying fallback:", error)
    }

    // Fallback Strategy: Create a rectangle with text
    try {
      this.editor.createShapes([
        {
          id: shapeId,
          type: "geo",
          x: position.x,
          y: position.y,
          props: {
            geo: "rectangle",
            color: color,
            w: Math.max(100, textContent.length * 8),
            h: 40,
            text: textContent,
          },
        },
      ])
      this.editor.select(shapeId)
      return {
        success: true,
        shapeId,
        error: `Text shape not supported, created rectangle with text: "${textContent}"`,
      }
    } catch (error) {
      console.error("All text creation strategies failed:", error)
      return {
        success: false,
        error: `Failed to create text shape: ${error instanceof Error ? error.message : "Unknown error"}`,
      }
    }
  }

  private executeModifyCommand(command: ParsedCommand): CommandResult {
    const selectedShapes = this.editor.getSelectedShapes()
    if (selectedShapes.length === 0) {
      return { success: false, error: "No shapes selected" }
    }

    try {
      selectedShapes.forEach((shape) => {
        const updateProps: Record<string, unknown> = { ...shape.props }

        // Handle color changes
        if (
          command.color &&
          (shape.type === "geo" ||
            shape.type === "text" ||
            shape.type === "arrow" ||
            shape.type === "line")
        ) {
          updateProps.color = this.normalizeColor(command.color)
        }

        // Handle size changes
        if (command.size && (shape.type === "geo" || shape.type === "frame")) {
          const currentProps = shape.props as { w?: number; h?: number }
          const newSize = this.getSize(command.size)

          // If relative size is specified, apply it
          if (command.size.relative) {
            updateProps.w = newSize.width
            updateProps.h = newSize.height
          } else {
            // Use exact dimensions if provided, otherwise keep current
            updateProps.w = command.size.width || currentProps.w || 100
            updateProps.h = command.size.height || currentProps.h || 100
          }
        }

        // Handle text changes
        if (
          command.text !== undefined &&
          (shape.type === "geo" || shape.type === "text")
        ) {
          updateProps.text = command.text
        }

        // Handle style changes
        if (command.style) {
          if (
            command.style.dash &&
            (shape.type === "geo" ||
              shape.type === "line" ||
              shape.type === "arrow")
          ) {
            const dashMap: Record<string, string> = {
              solid: "draw",
              dashed: "dashed",
              dotted: "dotted",
            }
            updateProps.dash = dashMap[command.style.dash] || "draw"
          }

          if (command.style.fill !== undefined && shape.type === "geo") {
            updateProps.fill = command.style.fill ? "solid" : "none"
          }
        }

        this.editor.updateShape({
          id: shape.id,
          type: shape.type,
          props: updateProps,
        })
      })

      return { success: true }
    } catch (error) {
      console.error("Error modifying shapes:", error)
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to modify shapes",
      }
    }
  }

  private executeMoveCommand(command: ParsedCommand): CommandResult {
    const selectedShapes = this.editor.getSelectedShapes()
    if (selectedShapes.length === 0) {
      return { success: false, error: "No shapes selected" }
    }

    if (!command.direction) {
      return { success: false, error: "No direction specified" }
    }

    const moveAmount = command.amount || 50

    try {
      selectedShapes.forEach((shape) => {
        let newX = shape.x
        let newY = shape.y

        switch (command.direction) {
          case "left":
          case "west":
            newX -= moveAmount
            break
          case "right":
          case "east":
            newX += moveAmount
            break
          case "up":
          case "north":
            newY -= moveAmount
            break
          case "down":
          case "south":
            newY += moveAmount
            break
          default:
            throw new Error(`Invalid direction: ${command.direction}`)
        }

        this.editor.updateShape({
          id: shape.id,
          type: shape.type,
          x: newX,
          y: newY,
        })
      })

      return { success: true }
    } catch (error) {
      console.error("Error moving shapes:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Failed to move shapes",
      }
    }
  }

  private executeDuplicateCommand(): CommandResult {
    const selectedShapes = this.editor.getSelectedShapes()
    if (selectedShapes.length === 0) {
      return { success: false, error: "No shapes selected" }
    }

    const offset = 20

    try {
      selectedShapes.forEach((shape) => {
        const newShapeId = createShapeId()
        this.editor.createShape({
          ...shape,
          id: newShapeId,
          x: shape.x + offset,
          y: shape.y + offset,
        })
      })

      return { success: true }
    } catch (error) {
      console.error("Error duplicating shapes:", error)
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to duplicate shapes",
      }
    }
  }

  private executeDeleteCommand(): CommandResult {
    const selectedShapes = this.editor.getSelectedShapes()
    if (selectedShapes.length === 0) {
      return { success: false, error: "No shapes selected" }
    }

    try {
      this.editor.deleteShapes(selectedShapes.map((s) => s.id))
      return { success: true }
    } catch (error) {
      console.error("Error deleting shapes:", error)
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to delete shapes",
      }
    }
  }

  private getPosition(position?: ParsedCommand["position"]): {
    x: number
    y: number
  } {
    const viewportPageBounds = this.editor.getViewportPageBounds()
    const centerX = viewportPageBounds
      ? viewportPageBounds.x + viewportPageBounds.w / 2
      : 400
    const centerY = viewportPageBounds
      ? viewportPageBounds.y + viewportPageBounds.h / 2
      : 300

    // If absolute coordinates are provided, use them relative to the center
    if (position?.x !== undefined && position?.y !== undefined) {
      return {
        x: centerX + position.x,
        y: centerY + position.y,
      }
    }

    // Handle relative positions
    switch (position?.relative) {
      case "center":
        return { x: centerX - 50, y: centerY - 40 }
      case "top-left":
        return {
          x: viewportPageBounds ? viewportPageBounds.x + 50 : 50,
          y: viewportPageBounds ? viewportPageBounds.y + 50 : 50,
        }
      case "top-right":
        return {
          x: viewportPageBounds
            ? viewportPageBounds.x + viewportPageBounds.w - 150
            : 650,
          y: viewportPageBounds ? viewportPageBounds.y + 50 : 50,
        }
      case "bottom-left":
        return {
          x: viewportPageBounds ? viewportPageBounds.x + 50 : 50,
          y: viewportPageBounds
            ? viewportPageBounds.y + viewportPageBounds.h - 150
            : 450,
        }
      case "bottom-right":
        return {
          x: viewportPageBounds
            ? viewportPageBounds.x + viewportPageBounds.w - 150
            : 650,
          y: viewportPageBounds
            ? viewportPageBounds.y + viewportPageBounds.h - 150
            : 450,
        }
      default:
        return { x: centerX - 50, y: centerY - 40 }
    }
  }

  private normalizeColor(color: string): string {
    // Handle hex codes
    if (color.startsWith("#")) {
      return color
    }

    // Extended color mapping
    const colorMap: Record<string, string> = {
      // Basic colors
      red: "red",
      blue: "blue",
      green: "green",
      yellow: "yellow",
      orange: "orange",
      purple: "violet",
      pink: "red",
      black: "black",
      white: "grey",
      gray: "grey",
      grey: "grey",
      brown: "orange",

      // Extended colors
      navy: "blue",
      teal: "green",
      lime: "green",
      magenta: "violet",
      cyan: "blue",
      maroon: "red",
      olive: "green",
      silver: "grey",
      gold: "yellow",
    }

    return colorMap[color.toLowerCase()] || "black"
  }

  private getSize(size?: ParsedCommand["size"]): {
    width: number
    height: number
  } {
    // If exact dimensions are provided
    if (size?.width && size?.height) {
      return { width: size.width, height: size.height }
    }

    // If only width is provided, make it square
    if (size?.width) {
      return { width: size.width, height: size.width }
    }

    // If only height is provided, use as width too for squares
    if (size?.height) {
      return { width: size.height, height: size.height }
    }

    // Handle relative sizes
    if (size?.relative) {
      const sizeMap: Record<string, { width: number; height: number }> = {
        tiny: { width: 30, height: 25 },
        small: { width: 60, height: 50 },
        medium: { width: 100, height: 80 },
        large: { width: 150, height: 120 },
        huge: { width: 250, height: 200 },
      }
      return sizeMap[size.relative] || sizeMap.medium
    }

    // Default size
    return { width: 100, height: 80 }
  }

  private createCompanionText(
    text: string,
    position: { x: number; y: number },
    color: string,
    offsetY: number
  ): void {
    try {
      const textShapeId = createShapeId()
      this.createTextWithFallback(
        textShapeId,
        { x: position.x, y: position.y + offsetY },
        color,
        text
      )
    } catch (error) {
      console.warn("Failed to create companion text:", error)
    }
  }
}
