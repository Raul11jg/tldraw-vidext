# tldraw Editor

A collaborative drawing editor built with tldraw, tRPC, and Next.js. This application provides a full-featured drawing canvas with automatic document persistence and real-time collaboration capabilities.

## Prerequisites

- **Node.js** 18.17 or later
- **npm** package manager
- **OpenAI API Key** - Required for AI-powered natural language commands

## Installation

1. Clone the repository:

```bash
git clone https://github.com/Raul11jg/tldraw.git
cd tldraw-editor
```

2. Install dependencies:

```bash
npm install
```

3. Set up your OpenAI API key:

Create a `.env.local` file in the root directory and add your OpenAI API key:

```bash
OPENAI_API_KEY=your_actual_openai_api_key_here
```

## Development

Start the development server:

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

### Development Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Create production build
- `npm run start` - Start production server
- `npm run lint` - Run ESLint for code quality
- `npm run prettier` - Format code with Prettier

## Production

Build and start the production server:

```bash
npm run build
npm run start
```

## Project Structure

```
tldraw-editor/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── page.tsx           # Home page
│   │   ├── editor/            # Editor route
│   │   │   └── page.tsx       # Drawing editor page
│   │   └── api/
│   │       └── trpc/          # tRPC API routes
│   ├── components/
│   │   ├── editor/            # Editor-specific components
│   │   │   └── tldraw-editor.tsx  # Main tldraw component
│   │   └── ui/                # Reusable UI components
│   ├── lib/
│   │   ├── trpc.ts           # tRPC client configuration
│   │   └── utils.ts          # Utility functions
│   └── server/
│       ├── index.ts          # tRPC server setup
│       └── routers/
│           └── document.ts   # Document API routes
├── public/                   # Static assets
└── package.json
```

## API Documentation

The application uses tRPC for type-safe API communication. All API endpoints are available under `/api/trpc`.

### Document Router

#### `document.getDocument`

Retrieves the current document snapshot.

**Method**: `GET`  
**Endpoint**: `/api/trpc/document.getDocument`  
**Response**: Returns the current tldraw document snapshot or `null` if no document exists.

#### `document.saveDocument`

Saves a document snapshot to the server.

**Method**: `POST`  
**Endpoint**: `/api/trpc/document.saveDocument`  
**Input**:

```typescript
{
  snapshot: TLStoreSnapshot | null // tldraw document snapshot or null to reset
}
```

**Response**:

```typescript
{
  success: true
}
```

## Testing API Calls

⚠️ **Important**: The `saveDocument` endpoint accepts any data but tldraw requires valid snapshot structures. Invalid data can cause schema migration errors and break the editor.

### Using curl

1. **Get Document**:

```bash
curl -X GET "http://localhost:3000/api/trpc/document.getDocument"
```

2. **Reset Document** (use this to clear invalid data):

```bash
curl -X POST "http://localhost:3000/api/trpc/document.saveDocument" \
  -H "Content-Type: application/json" \
  -d '{"snapshot": null}'
```

### Using Browser Console (Recommended)

This is the safest way to test since it uses actual tldraw data:

```javascript
// Note: These global variables are for testing purposes only
// In production, use proper tRPC client setup

// Access the tRPC client (if available in development)
const api = window.__trpc_client

// Get current document
api.document.getDocument.query().then(console.log)

// Alternative: Access via React DevTools or app context
// The editor instance is available through the Tldraw component
const editor = document.querySelector('[data-testid="canvas"]')?.__editor
if (editor) {
  // Get current snapshot (always valid)
  const snapshot = editor.store.getSnapshot()
  console.log("Current snapshot:", snapshot)

  // Save the current snapshot
  api.document.saveDocument.mutate({ snapshot }).then(console.log)
}
```

### Using Browser Developer Tools

1. Open the application at `http://localhost:3000/editor`
2. Open Developer Tools (F12)
3. Go to the Network tab
4. Draw something on the canvas
5. Observe the automatic API calls to `saveDocument`
6. Refresh the page to see `getDocument` calls
7. Check Console tab for any errors

### Testing Auto-save Functionality

1. Navigate to `/editor`
2. Create some shapes on the canvas
3. Wait 1 second (auto-save debounce)
4. Check the Network tab for `saveDocument` API calls
5. Refresh the page to verify persistence
6. Verify shapes are restored correctly

### Troubleshooting

#### Editor Shows Schema Migration Error

**Symptoms**:

- `TypeError: Cannot convert undefined or null to object`
- `Object.entries(<anonymous>)` error in console
- Editor fails to load

**Cause**: Invalid snapshot data was saved to the document store.

**Solution**: Reset the document store:

```bash
curl -X POST "http://localhost:3000/api/trpc/document.saveDocument" \
  -H "Content-Type: application/json" \
  -d '{"snapshot": null}'
```

Then refresh the editor page.

#### API Returns Success But Editor Doesn't Work

**Cause**: Data was saved successfully but isn't compatible with tldraw's schema.

**Solution**:

1. Reset document store (see above)
2. Only save snapshots generated by tldraw editor
3. Use browser console testing instead of arbitrary curl data

### API Safety Guidelines

For production use, consider:

- **Input Validation**: Validate snapshot structure before saving
- **Schema Versioning**: Handle tldraw schema version compatibility
- **Error Recovery**: Implement fallback to empty document on invalid data
- **Data Persistence**: Replace in-memory storage with database
- **Backup Strategy**: Regular backups of document snapshots

## Technology Stack

### Frontend

- **Next.js 15** - React framework with App Router
- **React 19** - UI library
- **TypeScript 5** - Type safety
- **Tailwind CSS 4** - Utility-first CSS framework
- **tldraw 3.15** - Collaborative canvas library

### Backend

- **tRPC 11** - End-to-end type-safe APIs
- **Zod 4** - Runtime type validation
- **React Query** - Server state management

### Development Tools

- **ESLint 9** - Code linting
- **Prettier 3.6** - Code formatting
- **Turbopack** - Fast bundler for development

### UI Components

- **Radix UI** - Unstyled, accessible UI primitives
- **Class Variance Authority** - Variant-based component styling
- **Tailwind Merge** - Utility class merging

## Application Flow

1. **Home Page** (`/`) - Landing page with navigation to the editor
2. **Editor Page** (`/editor`) - Loads the tldraw editor with:
   - Document retrieval via `getDocument` API
   - Auto-save functionality that triggers `saveDocument` every 1 second after changes
   - Error handling with retry mechanisms
   - AI-powered natural language command interface. Input in left side of the app
   - Demo action button for testing canvas interactions

## Data Persistence

Currently, the application uses **in-memory storage** on the server. This means:

- ✅ Data persists during the session
- ❌ Data is lost when the server restarts
- 🔄 Perfect for development and testing

For production use, consider implementing persistent storage (database, file system, or cloud storage).
