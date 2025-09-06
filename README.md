# Vue Live Preview Extension

A VS Code extension that provides live preview and reactivity inspection for Vue/Nuxt components - like having a mini Storybook integrated directly into your editor.

## Features

### 🔍 Component Live Preview Panel

- **Real-time Component Rendering**: See your Vue components rendered instantly within VS Code
- **Auto-refresh on Save**: Components update automatically when you modify the code
- **Integrated Preview**: No need to switch between browser and editor
- **Component Isolation**: Preview components in isolation like Storybook

### ⚡ Reactive State Inspector

- **Real-time Reactivity Tracking**: Monitor `ref()`, `reactive()`, and `computed()` values
- **Live State Changes**: Watch data changes as they happen
- **Visual State Inspector**: Dedicated panel showing current reactive state
- **Type Information**: See data types and current values for all reactive properties

## Installation

### Development Setup

1. **Clone and Setup**

   ```bash
   mkdir vue-live-preview-extension
   cd vue-live-preview-extension

   # Copy all the provided files into respective directories
   # src/extension.ts
   # src/previewPanel.ts
   # src/reactivityInspector.ts
   # src/previewServer.ts
   # package.json
   # tsconfig.json
   ```

2. **Install Dependencies**

   ```bash
   npm install
   ```

3. **Compile TypeScript**

   ```bash
   npm run compile
   ```

4. **Open in VS Code**

   ```bash
   code .
   ```

5. **Launch Extension Development Host**
   - Press `F5` or go to Run -> Start Debugging
   - This opens a new VS Code window with your extension loaded

## Usage

### Opening Component Preview

1. **Via Command Palette**

   - Open a `.vue` file
   - Press `Ctrl+Shift+P` (Windows/Linux) or `Cmd+Shift+P` (Mac)
   - Type "Vue Live Preview: Open Preview"

2. **Via Context Menu**

   - Right-click in a `.vue` file
   - Select "Open Live Preview"

3. **Via Editor Title**
   - Click the preview icon in the editor title bar when viewing a `.vue` file

### Reactivity Inspector

1. **Toggle Inspector Panel**

   - Use Command Palette: "Vue Live Preview: Toggle Reactivity Inspector"
   - Or it opens automatically with the preview

2. **Monitor Reactive Data**
   - The inspector shows all `ref()`, `reactive()`, and `computed()` values
   - Updates in real-time as you interact with the component
   - Expandable sections for different reactive types

## Architecture Overview

### Core Components

1. **Extension Main (`extension.ts`)**

   - Registers commands and handles VS Code lifecycle
   - Manages file watchers for auto-refresh
   - Coordinates between preview panel and reactivity inspector

2. **Preview Panel (`previewPanel.ts`)**

   - Creates and manages the webview for component preview
   - Handles communication between VS Code and preview content
   - Manages component rendering and updates

3. **Reactivity Inspector (`reactivityInspector.ts`)**

   - Dedicated panel for monitoring Vue reactivity
   - Real-time display of reactive state changes
   - Collapsible sections for different data types

4. **Preview Server (`previewServer.ts`)**
   - Express server for component compilation and serving
   - WebSocket support for live updates
   - Vue SFC compilation using `@vue/compiler-sfc`

### How It Works

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   VS Code       │    │  Preview Server  │    │   Webview       │
│                 │    │                  │    │                 │
│ ┌─────────────┐ │    │ ┌──────────────┐ │    │ ┌─────────────┐ │
│ │ .vue File   │◄┼────┼─│ Vue Compiler │ │    │ │ Rendered    │ │
│ └─────────────┘ │    │ └──────────────┘ │    │ │ Component   │ │
│                 │    │                  │    │ └─────────────┘ │
│ ┌─────────────┐ │    │ ┌──────────────┐ │    │                 │
│ │ File Watcher│◄┼────┼─│ WebSocket    │◄┼────┼─┐               │
│ └─────────────┘ │    │ │ Live Updates │ │    │ │               │
│                 │    │ └──────────────┘ │    │ │ ┌───────────┐ │
│ ┌─────────────┐ │    │                  │    │ └─│Reactivity │ │
│ │ Reactivity  │◄┼────┼──────────────────┼────┼───│Monitor    │ │
│ │ Inspector   │ │    │                  │    │   └───────────┘ │
│ └─────────────┘ │    │                  │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## Configuration

Add these settings to your VS Code `settings.json`:

```json
{
  "vueLivePreview.autoRefresh": true,
  "vueLivePreview.showReactivityInspector": true,
  "vueLivePreview.previewPort": 3333
}
```

### Available Settings

- `vueLivePreview.autoRefresh`: Auto-refresh preview on file changes (default: `true`)
- `vueLivePreview.showReactivityInspector`: Show reactivity inspector panel (default: `true`)
- `vueLivePreview.previewPort`: Port for the preview server (default: `3333`)

## Development Roadmap

### Phase 1: Basic Functionality ✅

- [x] VS Code extension structure
- [x] Basic webview preview panel
- [x] File watcher for auto-refresh
- [x] Reactivity inspector UI

### Phase 2: Vue Integration (Next Steps)

- [ ] Real Vue SFC parsing and compilation
- [ ] Proper component mounting and rendering
- [ ] Vue 3 Composition API reactivity hooks
- [ ] Support for props and slots

### Phase 3: Advanced Features

- [ ] Nuxt.js specific features
- [ ] Component story generation
- [ ] Props playground
- [ ] CSS modules support
- [ ] TypeScript support
- [ ] Multiple component variants

### Phase 4: Production Ready

- [ ] Error handling and debugging
- [ ] Performance optimization
- [ ] Comprehensive testing
- [ ] Documentation and examples
- [ ] VS Code marketplace publication

## Technical Challenges & Solutions

### Challenge 1: Vue SFC Compilation

**Problem**: VS Code extensions run in Node.js, but Vue components need browser environment.

**Solution**:

- Use `@vue/compiler-sfc` for server-side compilation
- Create an Express server to serve compiled components
- Use webviews to render components in browser-like environment

### Challenge 2: Reactivity Monitoring

**Problem**: Vue's reactivity system is internal and not easily inspectable.

**Solution**:

- Inject monitoring code during compilation
- Use Vue's `watch` API to track changes
- Custom reactivity proxy to intercept state changes

### Challenge 3: Live Updates

**Problem**: File changes need to trigger immediate preview updates.

**Solution**:

- VS Code file watchers for editor-side changes
- WebSocket connection for real-time communication
- Efficient diff-based updates to minimize re-rendering

## Contributing

### Development Workflow

1. **Setup Development Environment**

   ```bash
   git clone <your-repo>
   cd vue-live-preview-extension
   npm install
   npm run compile
   ```

2. **Launch Extension Development Host**

   - Press `F5` in VS Code
   - Test your changes in the new window

3. **Debug Extension**
   - Use VS Code's built-in debugger
   - Set breakpoints in TypeScript files
   - Check Debug Console for logs

### Project Structure

```
vue-live-preview-extension/
├── src/
│   ├── extension.ts          # Main extension entry point
│   ├── previewPanel.ts       # Component preview webview
│   ├── reactivityInspector.ts # Reactivity monitoring panel
│   └── previewServer.ts      # Express server for compilation
├── package.json              # Extension manifest
├── tsconfig.json            # TypeScript configuration
└── README.md                # This file
```

### Testing Strategy

1. **Unit Tests**: Test individual components and functions
2. **Integration Tests**: Test VS Code API interactions
3. **E2E Tests**: Test complete user workflows with real Vue components
4. **Performance Tests**: Ensure smooth operation with large codebases

## Next Steps

1. **Immediate (Next 1-2 weeks)**:

   - Implement real Vue SFC parsing
   - Add proper component mounting
   - Create basic reactivity hooks

2. **Short-term (1-2 months)**:

   - Add props support
   - Implement component isolation
   - Add error boundaries and debugging

3. **Long-term (3-6 months)**
   - Nuxt.js integration
   - Story generation
   - Marketplace publication

## Support & Issues

- Create issues for bugs and feature requests
- Check existing issues before creating new ones
- Include Vue version, VS Code version, and sample code for bug reports

---

This extension aims to bring the power of Storybook directly into VS Code, making Vue development faster and more interactive. The combination of live preview and reactivity inspection provides unprecedented insight into component behavior during development.
