import * as vscode from 'vscode';
import { PreviewPanel } from './previewPanel';
import { ReactivityInspector } from './reactivityInspector';
import { PreviewServer } from './previewServer';

export function activate(context: vscode.ExtensionContext) {
    console.log('Vue Live Preview extension is now active!');

    const previewServer = new PreviewServer();
    const reactivityInspector = new ReactivityInspector(context);

    // Start the preview server
    previewServer.start();

    // Register commands
    const openPreviewCommand = vscode.commands.registerCommand(
        'vueLivePreview.openPreview',
        () => {
            const activeEditor = vscode.window.activeTextEditor;
            if (activeEditor && activeEditor.document.fileName.endsWith('.vue')) {
                PreviewPanel.createOrShow(context.extensionUri, activeEditor.document.fileName);
            } else {
                vscode.window.showErrorMessage('Please open a Vue component file to preview.');
            }
        }
    );

    const refreshPreviewCommand = vscode.commands.registerCommand(
        'vueLivePreview.refreshPreview',
        () => {
            PreviewPanel.refresh();
        }
    );

    const toggleReactivityInspectorCommand = vscode.commands.registerCommand(
        'vueLivePreview.toggleReactivityInspector',
        () => {
            reactivityInspector.toggle();
        }
    );

    context.subscriptions.push(
        openPreviewCommand,
        refreshPreviewCommand,
        toggleReactivityInspectorCommand
    );

    // Auto-refresh on file changes
    const fileWatcher = vscode.workspace.createFileSystemWatcher('**/*.vue');
    fileWatcher.onDidChange((uri) => {
        const config = vscode.workspace.getConfiguration('vueLivePreview');
        if (config.get('autoRefresh')) {
            PreviewPanel.refresh();
            previewServer.notifyChange(uri.fsPath);
        }
    });

    context.subscriptions.push(fileWatcher);

    // Register the preview server for cleanup
    context.subscriptions.push({
        dispose: () => previewServer.stop()
    });
}

export function deactivate() {
    console.log('Vue Live Preview extension is now deactivated');
}