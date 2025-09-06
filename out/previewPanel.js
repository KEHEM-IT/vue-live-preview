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
exports.PreviewPanel = void 0;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
class PreviewPanel {
    static createOrShow(extensionUri, filePath) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;
        // If we already have a panel, show it
        if (PreviewPanel.currentPanel) {
            PreviewPanel.currentPanel._currentFilePath = filePath;
            PreviewPanel.currentPanel._panel.reveal(column);
            PreviewPanel.currentPanel._update();
            return;
        }
        // Otherwise, create a new panel
        const panel = vscode.window.createWebviewPanel(PreviewPanel.viewType, 'Vue Live Preview', column || vscode.ViewColumn.One, {
            enableScripts: true,
            localResourceRoots: [
                vscode.Uri.joinPath(extensionUri, 'media'),
                vscode.Uri.joinPath(extensionUri, 'out/compiled')
            ],
            retainContextWhenHidden: true
        });
        PreviewPanel.currentPanel = new PreviewPanel(panel, extensionUri, filePath);
    }
    static refresh() {
        if (PreviewPanel.currentPanel) {
            PreviewPanel.currentPanel._update();
        }
    }
    static kill() {
        PreviewPanel.currentPanel?.dispose();
        PreviewPanel.currentPanel = undefined;
    }
    static revive(panel, extensionUri, filePath) {
        PreviewPanel.currentPanel = new PreviewPanel(panel, extensionUri, filePath);
    }
    constructor(panel, extensionUri, filePath) {
        this._disposables = [];
        this._panel = panel;
        this._currentFilePath = filePath;
        // Set the webview's initial html content
        this._update();
        // Listen for when the panel is disposed
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
        // Handle messages from the webview
        this._panel.webview.onDidReceiveMessage(message => {
            switch (message.command) {
                case 'alert':
                    vscode.window.showErrorMessage(message.text);
                    return;
                case 'reactivityUpdate':
                    // Handle reactivity updates from the preview
                    this._handleReactivityUpdate(message.data);
                    return;
            }
        }, null, this._disposables);
    }
    dispose() {
        PreviewPanel.currentPanel = undefined;
        // Clean up our resources
        this._panel.dispose();
        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) {
                x.dispose();
            }
        }
    }
    _handleReactivityUpdate(data) {
        // Broadcast reactivity updates to the reactivity inspector
        vscode.commands.executeCommand('vueLivePreview.updateReactivity', data);
    }
    _update() {
        const webview = this._panel.webview;
        this._panel.title = `Preview: ${path.basename(this._currentFilePath)}`;
        this._panel.webview.html = this._getHtmlForWebview(webview);
    }
    _getHtmlForWebview(webview) {
        // Generate a unique nonce for security
        const nonce = getNonce();
        const componentName = path.basename(this._currentFilePath, '.vue');
        return `<!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; img-src ${webview.cspSource} https:; script-src 'nonce-${nonce}';">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Vue Live Preview</title>
                <style>
                    body {
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                        margin: 0;
                        padding: 20px;
                        background-color: var(--vscode-editor-background);
                        color: var(--vscode-editor-foreground);
                    }
                    .preview-container {
                        border: 1px solid var(--vscode-panel-border);
                        border-radius: 8px;
                        padding: 20px;
                        background-color: var(--vscode-editor-background);
                        margin-bottom: 20px;
                    }
                    .preview-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 15px;
                        padding-bottom: 10px;
                        border-bottom: 1px solid var(--vscode-panel-border);
                    }
                    .component-name {
                        font-weight: bold;
                        font-size: 16px;
                    }
                    .refresh-btn {
                        background: var(--vscode-button-background);
                        color: var(--vscode-button-foreground);
                        border: none;
                        padding: 6px 12px;
                        border-radius: 4px;
                        cursor: pointer;
                    }
                    .refresh-btn:hover {
                        background: var(--vscode-button-hoverBackground);
                    }
                    .preview-content {
                        min-height: 200px;
                        border: 1px dashed var(--vscode-panel-border);
                        border-radius: 4px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        background-color: white;
                        color: #333;
                    }
                    .reactivity-panel {
                        background-color: var(--vscode-sideBar-background);
                        border: 1px solid var(--vscode-panel-border);
                        border-radius: 8px;
                        padding: 15px;
                    }
                    .reactivity-title {
                        font-weight: bold;
                        margin-bottom: 10px;
                        color: var(--vscode-foreground);
                    }
                    .reactive-item {
                        margin: 5px 0;
                        font-family: 'Courier New', monospace;
                        font-size: 12px;
                    }
                    .loading {
                        color: var(--vscode-descriptionForeground);
                    }
                </style>
            </head>
            <body>
                <div class="preview-container">
                    <div class="preview-header">
                        <div class="component-name">${componentName}</div>
                        <button class="refresh-btn" onclick="refreshPreview()">Refresh</button>
                    </div>
                    <div class="preview-content" id="preview-content">
                        <div class="loading">Loading component preview...</div>
                    </div>
                </div>

                <div class="reactivity-panel">
                    <div class="reactivity-title">Reactivity Inspector</div>
                    <div id="reactivity-data">
                        <div class="loading">No reactive data detected</div>
                    </div>
                </div>

                <script nonce="${nonce}">
                    const vscode = acquireVsCodeApi();
                    
                    // Mock Vue component rendering for demonstration
                    function renderPreview() {
                        const previewContent = document.getElementById('preview-content');
                        previewContent.innerHTML = \`
                            <div style="padding: 20px; text-align: center;">
                                <h3>🚀 ${componentName} Component</h3>
                                <p>Component preview will be rendered here</p>
                                <button onclick="updateReactiveData()" style="padding: 8px 16px; margin: 10px;">
                                    Simulate State Change
                                </button>
                            </div>
                        \`;
                    }

                    function refreshPreview() {
                        renderPreview();
                        vscode.postMessage({
                            command: 'alert',
                            text: 'Preview refreshed!'
                        });
                    }

                    function updateReactiveData() {
                        const mockReactiveData = {
                            refs: {
                                count: Math.floor(Math.random() * 100),
                                message: 'Hello World',
                                isVisible: Math.random() > 0.5
                            },
                            reactive: {
                                user: {
                                    name: 'John Doe',
                                    age: 25 + Math.floor(Math.random() * 20)
                                }
                            }
                        };

                        displayReactiveData(mockReactiveData);
                        
                        vscode.postMessage({
                            command: 'reactivityUpdate',
                            data: mockReactiveData
                        });
                    }

                    function displayReactiveData(data) {
                        const reactivityData = document.getElementById('reactivity-data');
                        let html = '';
                        
                        if (data.refs) {
                            html += '<div><strong>Refs:</strong></div>';
                            Object.entries(data.refs).forEach(([key, value]) => {
                                html += \`<div class="reactive-item">ref(\${key}): \${JSON.stringify(value)}</div>\`;
                            });
                        }
                        
                        if (data.reactive) {
                            html += '<div style="margin-top: 10px;"><strong>Reactive:</strong></div>';
                            Object.entries(data.reactive).forEach(([key, value]) => {
                                html += \`<div class="reactive-item">reactive(\${key}): \${JSON.stringify(value)}</div>\`;
                            });
                        }

                        reactivityData.innerHTML = html;
                    }

                    // Initialize preview
                    renderPreview();
                    
                    // Simulate initial reactive data
                    setTimeout(updateReactiveData, 1000);
                </script>
            </body>
            </html>`;
    }
}
exports.PreviewPanel = PreviewPanel;
PreviewPanel.viewType = 'vueLivePreview';
function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}
//# sourceMappingURL=previewPanel.js.map