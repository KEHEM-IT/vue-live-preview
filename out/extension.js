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
exports.deactivate = exports.activate = void 0;
const vscode = __importStar(require("vscode"));
const previewPanel_1 = require("./previewPanel");
const reactivityInspector_1 = require("./reactivityInspector");
const previewServer_1 = require("./previewServer");
function activate(context) {
    console.log('Vue Live Preview extension is now active!');
    const previewServer = new previewServer_1.PreviewServer();
    const reactivityInspector = new reactivityInspector_1.ReactivityInspector(context);
    // Start the preview server
    previewServer.start();
    // Register commands
    const openPreviewCommand = vscode.commands.registerCommand('vueLivePreview.openPreview', () => {
        const activeEditor = vscode.window.activeTextEditor;
        if (activeEditor && activeEditor.document.fileName.endsWith('.vue')) {
            previewPanel_1.PreviewPanel.createOrShow(context.extensionUri, activeEditor.document.fileName);
        }
        else {
            vscode.window.showErrorMessage('Please open a Vue component file to preview.');
        }
    });
    const refreshPreviewCommand = vscode.commands.registerCommand('vueLivePreview.refreshPreview', () => {
        previewPanel_1.PreviewPanel.refresh();
    });
    const toggleReactivityInspectorCommand = vscode.commands.registerCommand('vueLivePreview.toggleReactivityInspector', () => {
        reactivityInspector.toggle();
    });
    context.subscriptions.push(openPreviewCommand, refreshPreviewCommand, toggleReactivityInspectorCommand);
    // Auto-refresh on file changes
    const fileWatcher = vscode.workspace.createFileSystemWatcher('**/*.vue');
    fileWatcher.onDidChange((uri) => {
        const config = vscode.workspace.getConfiguration('vueLivePreview');
        if (config.get('autoRefresh')) {
            previewPanel_1.PreviewPanel.refresh();
            previewServer.notifyChange(uri.fsPath);
        }
    });
    context.subscriptions.push(fileWatcher);
    // Register the preview server for cleanup
    context.subscriptions.push({
        dispose: () => previewServer.stop()
    });
}
exports.activate = activate;
function deactivate() {
    console.log('Vue Live Preview extension is now deactivated');
}
exports.deactivate = deactivate;
//# sourceMappingURL=extension.js.map