// app.js - Main Application Logic for CodeLive

class CodeEditor {
    constructor() {
        // Get DOM elements
        this.htmlCode = document.getElementById('htmlCode');
        this.cssCode = document.getElementById('cssCode');
        this.jsCode = document.getElementById('jsCode');
        this.output = document.getElementById('output');

        // Get control buttons
        this.runBtn = document.getElementById('runBtn');
        this.saveBtn = document.getElementById('saveBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.refreshBtn = document.getElementById('refreshOutput');

        // Debounce timer to optimize "real-time" rendering
        this.debounceTimer = null;
        this.DEBOUNCE_DELAY = 1000; // 1 second delay

        // Initialize everything
        this.init();
    }

    // Initialize editor setup
    init() {
        this.loadSavedCode();    // Load code from localStorage
        this.setupEventListeners(); // Bind UI actions
        this.run();              // Render initial code
        console.log('✅ CodeLive initialized successfully.');
    }

    // Setup all event listeners
    setupEventListeners() {
        // Action buttons
        this.runBtn.addEventListener('click', () => this.run());
        this.saveBtn.addEventListener('click', () => this.save());
        this.clearBtn.addEventListener('click', () => this.clear());
        this.downloadBtn.addEventListener('click', () => this.download());
        this.refreshBtn.addEventListener('click', () => this.run());

        // Auto-run code when user stops typing
        [this.htmlCode, this.cssCode, this.jsCode].forEach(editor => {
            editor.addEventListener('input', () => this.debouncedRun());

            // Enable Tab indentation in textareas
            editor.addEventListener('keydown', e => {
                if (e.key === 'Tab') {
                    e.preventDefault();
                    this.insertTab(editor);
                }
            });
        });

        // Panel collapse buttons
        document.querySelectorAll('.toggle-btn').forEach(btn => {
            btn.addEventListener('click', e => this.togglePanel(e.target));
        });
    }

    // Debounced code execution
    debouncedRun() {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => this.run(), this.DEBOUNCE_DELAY);
    }

    // Run and display the result inside iframe
    run() {
        try {
            const html = this.htmlCode.value;
            const css = this.cssCode.value;
            const js = this.jsCode.value;

            const outputHTML = `
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <style>
                        body { margin: 0; padding: 10px; font-family: Arial, sans-serif; }
                        ${css}
                    </style>
                </head>
                <body>
                    ${html}
                    <script>
                        try {
                            ${js}
                        } catch (error) {
                            document.body.innerHTML += '<div style="color:red; padding:10px; border:2px solid red; background:#ffe6e6; margin-top:10px;"><strong>JavaScript Error:</strong><br>' + error.message + '</div>';
                            console.error('JavaScript Error:', error);
                        }
                    </script>
                </body>
                </html>
            `;

            this.renderOutput(outputHTML);
        } catch (error) {
            console.error('Error during run():', error);
            this.showError('Something went wrong while running your code.');
        }
    }

    // Render HTML content into iframe securely
    renderOutput(content) {
        if ('srcdoc' in this.output) {
            this.output.srcdoc = content;
        } else {
            const doc = this.output.contentDocument || this.output.contentWindow.document;
            doc.open();
            doc.write(content);
            doc.close();
        }
    }

    // Save code to local storage
    save() {
        const html = this.htmlCode.value;
        const css = this.cssCode.value;
        const js = this.jsCode.value;

        if (CodeStorage.save(html, css, js)) {
            this.showNotification('✅ Code saved successfully!', 'success');
        } else {
            this.showNotification('❌ Failed to save code!', 'error');
        }
    }

    // Load previously saved code
    loadSavedCode() {
        const saved = CodeStorage.load();
        this.htmlCode.value = saved.html;
        this.cssCode.value = saved.css;
        this.jsCode.value = saved.js;
        if (saved.lastSaved) {
            console.log('Restored code from:', new Date(saved.lastSaved).toLocaleString());
        }
    }

    // Clear all editors and local storage
    clear() {
        if (confirm('⚠ Are you sure you want to clear all code? This will delete saved data as well.')) {
            this.htmlCode.value = '';
            this.cssCode.value = '';
            this.jsCode.value = '';
            CodeStorage.clear();
            this.run();
            this.showNotification('🗑️ Cleared all code.', 'info');
        }
    }

    // Download the full webpage as an HTML file
    download() {
        const html = this.htmlCode.value;
        const css = this.cssCode.value;
        const js = this.jsCode.value;

        const fullHTML = CodeStorage.exportAsHTML(html, css, js);
        const blob = new Blob([fullHTML], { type: 'text/html' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `codelive-${Date.now()}.html`;
        a.click();

        URL.revokeObjectURL(url);
        this.showNotification('⬇️ Code downloaded successfully!', 'success');
    }

    // Add Tab indentation in textarea
    insertTab(editor) {
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        editor.value = editor.value.substring(0, start) + '    ' + editor.value.substring(end);
        editor.selectionStart = editor.selectionEnd = start + 4;
    }

    // Collapse/expand a panel
    togglePanel(btn) {
        const targetId = btn.getAttribute('data-target');
        const target = document.getElementById(targetId);

        if (target.style.display === 'none') {
            target.style.display = 'block';
            btn.textContent = '−';
        } else {
            target.style.display = 'none';
            btn.textContent = '+';
        }
    }

    // Show user notifications (floating alert)
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 6px;
            background: ${
                type === 'success' ? '#16825d'
                : type === 'error' ? '#d13438'
                : '#007acc'
            };
            color: white;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            font-weight: 500;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2500);
    }

    // Show an error page in the output iframe
    showError(message) {
        const errorHTML = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <style>
                    body {
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        height: 100vh;
                        background: #ffe6e6;
                        font-family: sans-serif;
                        margin: 0;
                    }
                    .error-box {
                        padding: 20px;
                        border: 2px solid #d13438;
                        background: #fff;
                        border-radius: 8px;
                        color: #d13438;
                        text-align: center;
                    }
                </style>
            </head>
            <body>
                <div class="error-box">
                    <h3>⚠️ Error</h3>
                    <p>${message}</p>
                </div>
            </body>
            </html>
        `;
        this.renderOutput(errorHTML);
    }
}

// Add lightweight animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(300px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(300px); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Start the editor when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CodeEditor();
});