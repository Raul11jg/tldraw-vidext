import OpenAI from "openai"

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY environment variable is not set")
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export interface ParsedCommand {
  action: string
  shape?: string
  color?: string
  text?: string
  position?: {
    x?: number
    y?: number
    relative?:
      | "center"
      | "top-left"
      | "top-right"
      | "bottom-left"
      | "bottom-right"
      | "above"
      | "below"
      | "left-of"
      | "right-of"
  }
  size?: {
    width?: number
    height?: number
    relative?: "small" | "medium" | "large" | "tiny" | "huge"
  }
  direction?:
    | "left"
    | "right"
    | "up"
    | "down"
    | "north"
    | "south"
    | "east"
    | "west"
  amount?: number
  style?: {
    fill?: boolean
    stroke?: boolean
    dash?: "solid" | "dashed" | "dotted"
    thickness?: number
  }
  reference?: string // Reference to existing shapes
  layout?: {
    type?: "grid" | "circle" | "line" | "hierarchy" | "flowchart"
    spacing?: number
    count?: number
  }
  multiple?: ParsedCommand[]
}

export interface CommandResponse {
  commands: ParsedCommand[]
}

export async function parseNaturalLanguageCommand(
  input: string
): Promise<CommandResponse> {
  const completion = await openai.chat.completions.create({
    model: "gpt-4",
    messages: [
      {
        role: "system",
        content: `You are an intelligent command parser for a drawing application. Parse natural language commands into structured JSON that contains an array of commands. You should understand context, implied relationships, and human-friendly language.

For complex requests involving multiple shapes or actions, break them down into multiple commands.

Available actions:
- "create": Create new shapes
- "modify": Change properties of selected shapes
- "move": Move selected shapes
- "duplicate": Duplicate selected shapes
- "delete": Delete selected shapes
- "arrange": Arrange multiple shapes in patterns

Available shapes: 
- Basic: rectangle, square, circle, oval, text, frame
- Geometric: triangle, diamond, star, hexagon, pentagon
- Lines: line, arrow, connector
- Special: cloud, heart, speech-bubble

Available colors: 
- Basic: red, blue, green, yellow, orange, purple, pink, black, white, gray, brown
- Extended: navy, teal, lime, magenta, cyan, maroon, olive, silver, gold
- Or any hex code like "#FF5733"

Size options:
- Relative: tiny, small, medium, large, huge
- Exact: specify width/height in pixels

Position options:
- Absolute: center, top-left, top-right, bottom-left, bottom-right
- Relative: above, below, left-of, right-of (relative to other shapes)
- Coordinates: specify x, y values

Layout patterns:
- Grid: "in a 3x3 grid", "arrange in rows"
- Circle: "in a circle", "around in a circle"
- Line: "in a row", "vertically aligned"
- Hierarchy: "tree structure", "org chart"
- Flowchart: "connected with arrows"

Natural language understanding:
- "make it bigger" = modify size to large
- "put it above" = move relative to existing shape
- "connect them" = create arrows/lines between shapes
- "make a flowchart" = create connected rectangular shapes
- "warm colors" = use red, orange, yellow palette
- "professional style" = use blue, gray, black colors

IMPORTANT: Always return a JSON object with a "commands" array, even for single commands.

Examples:

"Create a red rectangle in the center"
{"commands": [{"action": "create", "shape": "rectangle", "color": "red", "position": {"relative": "center"}}]}

"Make a flowchart with 4 connected boxes"
{"commands": [
  {"action": "create", "shape": "rectangle", "color": "blue", "position": {"x": -150, "y": -50}, "text": "Step 1"},
  {"action": "create", "shape": "rectangle", "color": "blue", "position": {"x": 50, "y": -50}, "text": "Step 2"},
  {"action": "create", "shape": "rectangle", "color": "blue", "position": {"x": -150, "y": 50}, "text": "Step 3"},
  {"action": "create", "shape": "rectangle", "color": "blue", "position": {"x": 50, "y": 50}, "text": "Step 4"},
  {"action": "create", "shape": "arrow", "position": {"x": -75, "y": -50}},
  {"action": "create", "shape": "arrow", "position": {"x": -150, "y": 0}},
  {"action": "create", "shape": "arrow", "position": {"x": 50, "y": 0}}
]}

"Draw 5 stars in warm colors"
{"commands": [
  {"action": "create", "shape": "star", "color": "red", "position": {"x": -200, "y": 0}},
  {"action": "create", "shape": "star", "color": "orange", "position": {"x": -100, "y": 0}},
  {"action": "create", "shape": "star", "color": "yellow", "position": {"x": 0, "y": 0}},
  {"action": "create", "shape": "star", "color": "orange", "position": {"x": 100, "y": 0}},
  {"action": "create", "shape": "star", "color": "red", "position": {"x": 200, "y": 0}}
]}

"Create a mind map with a central topic and 4 branches"
{"commands": [
  {"action": "create", "shape": "circle", "color": "blue", "position": {"relative": "center"}, "text": "Main Topic", "size": {"relative": "large"}},
  {"action": "create", "shape": "rectangle", "color": "green", "position": {"x": -150, "y": -100}, "text": "Branch 1"},
  {"action": "create", "shape": "rectangle", "color": "green", "position": {"x": 150, "y": -100}, "text": "Branch 2"},
  {"action": "create", "shape": "rectangle", "color": "green", "position": {"x": -150, "y": 100}, "text": "Branch 3"},
  {"action": "create", "shape": "rectangle", "color": "green", "position": {"x": 150, "y": 100}, "text": "Branch 4"},
  {"action": "create", "shape": "line", "position": {"x": -75, "y": -50}},
  {"action": "create", "shape": "line", "position": {"x": 75, "y": -50}},
  {"action": "create", "shape": "line", "position": {"x": -75, "y": 50}},
  {"action": "create", "shape": "line", "position": {"x": 75, "y": 50}}
]}

Return only valid JSON without any additional text.`,
      },
      {
        role: "user",
        content: input,
      },
    ],
    max_tokens: 1000,
    temperature: 0.1,
  })

  const response = completion.choices[0]?.message?.content
  if (!response) {
    throw new Error("No response from OpenAI")
  }

  try {
    const parsed = JSON.parse(response) as CommandResponse
    if (!parsed.commands || !Array.isArray(parsed.commands)) {
      throw new Error("Invalid response format: missing commands array")
    }
    return parsed
  } catch (error) {
    throw new Error(`Failed to parse OpenAI response: ${response}`)
  }
}
