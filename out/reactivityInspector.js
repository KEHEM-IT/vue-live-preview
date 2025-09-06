"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReactivityInspector = void 0;
const vscode = __importStar(require("vscode"));
class ReactivityInspector {
    constructor(context) {
        this._reactiveData = {};
        this._context = context;
        // Register command to update reactivity data
        context.subscriptions.push(vscode.commands.registerCommand('vueLivePreview.updateReactivity', (data) => {
            this.updateReactiveData(data);
        }));
    }
    toggle() {
        if (this._panel) {
            this._panel.dispose();
            this._panel = undefined;
        }
        else {
            this._showPanel();
        }
    }
    _showPanel() {
        this._panel = vscode.window.createWebviewPanel('reactivityInspector', 'Reactivity Inspector', vscode.ViewColumn.Two, {
            enableScripts: true,
            retainContextWhenHidden: true
        });
        this._panel.webview.html = this._getWebviewContent();
        this._panel.onDidDispose(() => {
            this._panel = undefined;
        });
        // Send current reactive data
        if (Object.keys(this._reactiveData).length > 0) {
            this._panel.webview.postMessage({
                command: 'updateReactiveData',
                data: this._reactiveData
            });
        }
    }
    updateReactiveData(data) {
        this._reactiveData = { ...this._reactiveData, ...data };
        if (this._panel) {
            this._panel.webview.postMessage({
                command: 'updateReactiveData',
                data: this._reactiveData
            });
        }
    }
    _getWebviewContent() {
        return `<!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Reactivity Inspector</title>
            <style>
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    margin: 0;
                    padding: 20px;
                    background-color: var(--vscode-editor-background);
                    color: var(--vscode-editor-foreground);
                }
                .inspector-container {
                    display: flex;
                    flex-direction: column;
                    gap: 20px;
                }
                .reactive-section {
                    border: 1px solid var(--vscode-panel-border);
                    border-radius: 8px;
                    padding: 15px;
                    background-color: var(--vscode-sideBar-background);
                }
                .section-title {
                    font-weight: bold;
                    font-size: 14px;
                    margin-bottom: 10px;
                    color: var(--vscode-foreground);
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }
                .reactive-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 8px 12px;
                    margin: 4px 0;
                    background-color: var(--vscode-editor-background);
                    border-radius: 4px;
                    border: 1px solid var(--vscode-input-border);
                    font-family: 'Courier New', monospace;
                    font-size: 12px;
                }
                .reactive-key {
                    font-weight: bold;
                    color: var(--vscode-symbolIcon-variableForeground);
                }
                .reactive-value {
                    color: var(--vscode-debugTokenExpression-value);
                    max-width: 200px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .reactive-type {
                    font-size: 10px;
                    color: var(--vscode-descriptionForeground);
                    background-color: var(--vscode-badge-background);
                    padding: 2px 6px;
                    border-radius: 10px;
                    margin-left: 8px;
                }
                .no-data {
                    color: var(--vscode-descriptionForeground);
                    font-style: italic;
                    text-align: center;
                    padding: 20px;
                }
                .update-timestamp {
                    font-size: 11px;
                    color: var(--vscode-descriptionForeground);
                    text-align: right;
                    margin-top: 10px;
                }
                .collapsible {
                    cursor: pointer;
                    user-select: none;
                }
                .collapsible:before {
                    content: '▼';
                    margin-right: 6px;
                    transition: transform 0.2s;
                }
                .collapsible.collapsed:before {
                    transform: rotate(-90deg);
                }
                .collapsible-content {
                    display: block;
                }
                .collapsible-content.collapsed {
                    display: none;
                }
            </style>
        </head>
        <body>
            <div class="inspector-container">
                <h2>🔍 Vue Reactivity Inspector</h2>
                
                <div class="reactive-section">
                    <div class="section-title collapsible" onclick="toggleSection('refs')">
                        📦 Refs
                    </div>
                    <div id="refs-content" class="collapsible-content">
                        <div id="refs-data" class="no-data">No ref data available</div>
                    </div>
                </div>

                <div class="reactive-section">
                    <div class="section-title collapsible" onclick="toggleSection('reactive')">
                        ⚡ Reactive Objects
                    </div>
                    <div id="reactive-content" class="collapsible-content">
                        <div id="reactive-data" class="no-data">No reactive data available</div>
                    </div>
                </div>

                <div class="reactive-section">
                    <div class="section-title collapsible" onclick="toggleSection('computed')">
                        🧮 Computed Properties
                    </div>
                    <div id="computed-content" class="collapsible-content">
                        <div id="computed-data" class="no-data">No computed properties available</div>
                    </div>
                </div>

                <div id="update-time" class="update-timestamp"></div>
            </div>

            <script>
                const vscode = acquireVsCodeApi();

                function toggleSection(sectionId) {
                    const header = document.querySelector(\`[onclick="toggleSection('\${sectionId}')\"]\`);
                    const content = document.getElementById(\`\${sectionId}-content\`);
                    
                    header.classList.toggle('collapsed');
                    content.classList.toggle('collapsed');
                }

                function formatValue(value) {
                    if (typeof value === 'object' && value !== null) {
                        return JSON.stringify(value, null, 2);
                    }
                    return String(value);
                }

                function getValueType(value) {
                    if (value === null) return 'null';
                    if (Array.isArray(value)) return 'array';
                    return typeof value;
                }

                function renderReactiveItems(data, containerId) {
                    const container = document.getElementById(containerId);
                    if (!data || Object.keys(data).length === 0) {
                        container.innerHTML = '<div class="no-data">No data available</div>';
                        return;
                    }

                    let html = '';
                    Object.entries(data).forEach(([key, value]) => {
                        const valueType = getValueType(value);
                        const displayValue = formatValue(value);
                        html += \`
                            <div class="reactive-item">
                                <span class="reactive-key">\${key}</span>
                                <div>
                                    <span class="reactive-value" title="\${displayValue}">\${displayValue}</span>
                                    <span class="reactive-type">\${valueType}</span>
                                </div>
                            </div>
                        \`;
                    });

                    container.innerHTML = html;
                }

                function updateReactiveData(data) {
                    // Update refs
                    renderReactiveItems(data.refs, 'refs-data');
                    
                    // Update reactive objects
                    renderReactiveItems(data.reactive, 'reactive-data');
                    
                    // Update computed properties
                    renderReactiveItems(data.computed, 'computed-data');

                    // Update timestamp
                    const timestamp = new Date().toLocaleTimeString();
                    document.getElementById('update-time').textContent = \`Last updated: \${timestamp}\`;
                }

                // Listen for messages from the extension
                window.addEventListener('message', event => {
                    const message = event.data;
                    switch (message.command) {
                        case 'updateReactiveData':
                            updateReactiveData(message.data);
                            break;
                    }
                });

                // Initialize with empty state
                updateReactiveData({});
            </script>
        </body>
        </html>`;
    }
}
exports.ReactivityInspector = ReactivityInspector;
//# sourceMappingURL=reactivityInspector.js.map