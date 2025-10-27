// storage.js - Handles local storage operations

const CodeStorage = {
    // Keys for localStorage
    STORAGE_KEYS: {
        HTML: 'codelive_html',
        CSS: 'codelive_css',
        JS: 'codelive_js',
        LAST_SAVED: 'codelive_last_saved'
    },

    // Save code to localStorage
    save(html, css, js) {
        try {
            localStorage.setItem(this.STORAGE_KEYS.HTML, html);
            localStorage.setItem(this.STORAGE_KEYS.CSS, css);
            localStorage.setItem(this.STORAGE_KEYS.JS, js);
            localStorage.setItem(this.STORAGE_KEYS.LAST_SAVED, new Date().toISOString());
            return true;
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            return false;
        }
    },

    // Load code from localStorage
    load() {
        return {
            html: localStorage.getItem(this.STORAGE_KEYS.HTML) || '',
            css: localStorage.getItem(this.STORAGE_KEYS.CSS) || '',
            js: localStorage.getItem(this.STORAGE_KEYS.JS) || '',
            lastSaved: localStorage.getItem(this.STORAGE_KEYS.LAST_SAVED)
        };
    },

    // Clear all saved code
    clear() {
        try {
            localStorage.removeItem(this.STORAGE_KEYS.HTML);
            localStorage.removeItem(this.STORAGE_KEYS.CSS);
            localStorage.removeItem(this.STORAGE_KEYS.JS);
            localStorage.removeItem(this.STORAGE_KEYS.LAST_SAVED);
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    },

    // Export code as HTML file
    exportAsHTML(html, css, js) {
        const fullHTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CodeLive Export</title>
    <style>
${css}
    </style>
</head>
<body>
${html}
    <script>
${js}
    </script>
</body>
</html>`;
        return fullHTML;
    }
};