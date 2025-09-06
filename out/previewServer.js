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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PreviewServer = void 0;
const express_1 = __importDefault(require("express"));
const WebSocket = __importStar(require("ws"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const compiler_sfc_1 = require("@vue/compiler-sfc");
class PreviewServer {
    constructor() {
        this.server = null;
        this.wss = null;
        this.port = 3333;
        this.clients = new Set();
        this.app = (0, express_1.default)();
        this.setupMiddleware();
        this.setupRoutes();
    }
    setupMiddleware() {
        this.app.use(express_1.default.json());
        this.app.use(express_1.default.static(path.join(__dirname, 'public')));
        // CORS middleware
        this.app.use((req, res, next) => {
            res.header('Access-Control-Allow-Origin', '*');
            res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
            res.header('Access-Control-Allow-Headers', 'Content-Type');
            next();
        });
    }
    setupRoutes() {
        // Main preview route
        this.app.get('/preview/:componentPath', (req, res) => {
            const componentPath = decodeURIComponent(req.params.componentPath);
            this.serveComponentPreview(componentPath, res);
        });
        // API route for component compilation
        this.app.post('/api/compile', (req, res) => {
            const { source, filename } = req.body;
            try {
                const compiled = this.compileVueComponent(source, filename);
                res.json({ success: true, compiled });
            }
            catch (error) {
                res.json({ success: false, error: error });
            }
        });
        // WebSocket endpoint for live updates
        this.app.get('/ws', (req, res) => {
            res.status(200).send('WebSocket endpoint available');
        });
    }
    async serveComponentPreview(componentPath, res) {
        try {
            if (!fs.existsSync(componentPath)) {
                return res.status(404).send('Component not found');
            }
            const componentSource = fs.readFileSync(componentPath, 'utf-8');
            const componentName = path.basename(componentPath, '.vue');
            const previewHtml = this.generatePreviewHTML(componentSource, componentName);
            res.send(previewHtml);
        }
        catch (error) {
            console.error('Error serving component preview:', error);
            res.status(500).send('Error rendering component preview');
        }
    }
    compileVueComponent(source, filename) {
        // Parse SFC
        const { parse } = require('@vue/compiler-sfc');
        const { descriptor } = parse(source, { filename });
        let compiledTemplate = '';
        let compiledScript = '';
        let compiledStyle = '';
        // Compile template
        if (descriptor.template) {
            const templateResult = (0, compiler_sfc_1.compileTemplate)({
                source: descriptor.template.content,
                filename,
                id: filename,
            });
            compiledTemplate = templateResult.code;
        }
        // Process script
        if (descriptor.script) {
            compiledScript = descriptor.script.content;
        }
        else if (descriptor.scriptSetup) {
            // Handle script setup (simplified)
            compiledScript = descriptor.scriptSetup.content;
        }
        // Process styles
        if (descriptor.styles && descriptor.styles.length > 0) {
            compiledStyle = descriptor.styles
                .map((style) => style.content)
                .join('\n');
        }
        return {
            template: compiledTemplate,
            script: compiledScript,
            style: compiledStyle
        };
    }
    generatePreviewHTML(componentSource, componentName) {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${componentName} Preview</title>
    <script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .preview-container {
            background: white;
            border-radius: 8px;
            padding: 20px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            margin-bottom: 20px;
        }
        .reactivity-monitor {
            position: fixed;
            top: 20px;
            right: 20px;
            width: 300px;
            background: white;
            border-radius: 8px;
            padding: 15px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            font-size: 12px;
            max-height: 400px;
            overflow-y: auto;
        }
        .monitor-title {
            font-weight: bold;
            margin-bottom: 10px;
            color: #2c3e50;
        }
        .reactive-item {
            margin: 5px 0;
            padding: 5px;
            background: #f8f9fa;
            border-radius: 4px;
            font-family: monospace;
        }
    </style>
</head>
<body>
    <div class="preview-container">
        <h2>Preview: ${componentName}</h2>
        <div id="app"></div>
    </div>
    
    <div class="reactivity-monitor">
        <div class="monitor-title">Reactivity Monitor</div>
        <div id="reactivity-data"></div>
    </div>

    <script>
        const { createApp, ref, reactive, computed, watch, watchEffect } = Vue;

        // Reactivity monitoring system
        const reactivityMonitor = {
            refs: new Map(),
            reactives: new Map(),
            computed: new Map(),
            
            trackRef(name, refValue) {
                this.refs.set(name, refValue);
                this.updateDisplay();
                
                // Watch for changes
                watch(refValue, (newVal, oldVal) => {
                    this.notifyChange('ref', name, newVal, oldVal);
                }, { deep: true });
            },
            
            trackReactive(name, reactiveValue) {
                this.reactives.set(name, reactiveValue);
                this.updateDisplay();
                
                // Watch for changes
                watch(reactiveValue, (newVal, oldVal) => {
                    this.notifyChange('reactive', name, newVal, oldVal);
                }, { deep: true });
            },
            
            trackComputed(name, computedValue) {
                this.computed.set(name, computedValue);
                this.updateDisplay();
                
                // Watch for changes
                watch(computedValue, (newVal, oldVal) => {
                    this.notifyChange('computed', name, newVal, oldVal);
                });
            },
            
            notifyChange(type, name, newVal, oldVal) {
                console.log(\`[\${type}] \${name} changed:\`, { from: oldVal, to: newVal });
                this.updateDisplay();
                
                // Send to VS Code extension if available
                if (window.vscode) {
                    window.vscode.postMessage({
                        command: 'reactivityUpdate',
                        data: this.getAllData()
                    });
                }
            },
            
            updateDisplay() {
                const container = document.getElementById('reactivity-data');
                let html = '';
                
                if (this.refs.size > 0) {
                    html += '<strong>Refs:</strong><br>';
                    this.refs.forEach((value, name) => {
                        html += \`<div class="reactive-item">\${name}: \${JSON.stringify(value.value)}</div>\`;
                    });
                }
                
                if (this.reactives.size > 0) {
                    html += '<strong>Reactive:</strong><br>';
                    this.reactives.forEach((value, name) => {
                        html += \`<div class="reactive-item">\${name}: \${JSON.stringify(value)}</div>\`;
                    });
                }
                
                if (this.computed.size > 0) {
                    html += '<strong>Computed:</strong><br>';
                    this.computed.forEach((value, name) => {
                        html += \`<div class="reactive-item">\${name}: \${JSON.stringify(value.value)}</div>\`;
                    });
                }
                
                container.innerHTML = html || 'No reactive data';
            },
            
            getAllData() {
                const data = { refs: {}, reactive: {}, computed: {} };
                
                this.refs.forEach((value, name) => {
                    data.refs[name] = value.value;
                });
                
                this.reactives.forEach((value, name) => {
                    data.reactive[name] = value;
                });
                
                this.computed.forEach((value, name) => {
                    data.computed[name] = value.value;
                });
                
                return data;
            }
        };

        // Create a demo component for preview
        const DemoComponent = {
            setup() {
                // Demo reactive data
                const count = ref(0);
                const message = ref('Hello Vue!');
                const user = reactive({
                    name: 'John Doe',
                    age: 25,
                    email: 'john@example.com'
                });
                
                const doubledCount = computed(() => count.value * 2);
                const userInfo = computed(() => \`\${user.name} (\${user.age})\`);
                
                // Register with reactivity monitor
                reactivityMonitor.trackRef('count', count);
                reactivityMonitor.trackRef('message', message);
                reactivityMonitor.trackReactive('user', user);
                reactivityMonitor.trackComputed('doubledCount', doubledCount);
                reactivityMonitor.trackComputed('userInfo', userInfo);
                
                const increment = () => {
                    count.value++;
                };
                
                const updateMessage = () => {
                    const messages = ['Hello Vue!', 'Reactive Data!', 'Live Preview!', 'VS Code Extension!'];
                    message.value = messages[Math.floor(Math.random() * messages.length)];
                };
                
                const updateUser = () => {
                    user.age = 25 + Math.floor(Math.random() * 20);
                    const names = ['John Doe', 'Jane Smith', 'Bob Johnson', 'Alice Brown'];
                    user.name = names[Math.floor(Math.random() * names.length)];
                };
                
                return {
                    count,
                    message,
                    user,
                    doubledCount,
                    userInfo,
                    increment,
                    updateMessage,
                    updateUser
                };
            },
            template: \`
                <div style="padding: 20px;">
                    <h3>{{ message }}</h3>
                    <p>Count: {{ count }} (doubled: {{ doubledCount }})</p>
                    <p>User: {{ userInfo }}</p>
                    <p>Email: {{ user.email }}</p>
                    
                    <div style="margin: 20px 0;">
                        <button @click="increment" style="margin: 5px; padding: 8px 16px;">
                            Increment Count
                        </button>
                        <button @click="updateMessage" style="margin: 5px; padding: 8px 16px;">
                            Change Message
                        </button>
                        <button @click="updateUser" style="margin: 5px; padding: 8px 16px;">
                            Update User
                        </button>
                    </div>
                    
                    <div style="background: #f0f0f0; padding: 15px; border-radius: 8px; margin-top: 20px;">
                        <h4>Component Features:</h4>
                        <ul>
                            <li>✅ Live reactivity tracking</li>
                            <li>✅ Real-time state inspection</li>
                            <li>✅ Computed properties monitoring</li>
                            <li>✅ VS Code integration ready</li>
                        </ul>
                    </div>
                </div>
            \`
        };

        // Create and mount the app
        createApp(DemoComponent).mount('#app');

        // WebSocket connection for live updates
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = \`\${protocol}//\${window.location.host}/ws\`;
        
        try {
            const ws = new WebSocket(wsUrl);
            
            ws.onopen = () => {
                console.log('WebSocket connected for live updates');
            };
            
            ws.onmessage = (event) => {
                const data = JSON.parse(event.data);
                if (data.type === 'reload') {
                    window.location.reload();
                }
            };
            
            ws.onclose = () => {
                console.log('WebSocket disconnected');
            };
        } catch (error) {
            console.log('WebSocket not available');
        }
    </script>
</body>
</html>`;
    }
    start() {
        this.server = this.app.listen(this.port, () => {
            console.log(`Preview server running on http://localhost:${this.port}`);
        });
        // Setup WebSocket server
        this.wss = new WebSocket.Server({ server: this.server, path: '/ws' });
        this.wss.on('connection', (ws) => {
            console.log('WebSocket client connected');
            this.clients.add(ws);
            ws.on('close', () => {
                this.clients.delete(ws);
                console.log('WebSocket client disconnected');
            });
        });
    }
    stop() {
        if (this.server) {
            this.server.close();
            this.server = null;
        }
        if (this.wss) {
            this.wss.close();
            this.wss = null;
        }
        this.clients.clear();
        console.log('Preview server stopped');
    }
    notifyChange(filePath) {
        const message = JSON.stringify({
            type: 'fileChanged',
            filePath,
            timestamp: Date.now()
        });
        this.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        });
    }
    broadcast(message) {
        const messageStr = JSON.stringify(message);
        this.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(messageStr);
            }
        });
    }
}
exports.PreviewServer = PreviewServer;
//# sourceMappingURL=previewServer.js.map