/**
 * Main Application
 * Initializes and coordinates all modules
 */

const App = (() => {
    // Application state
    let currentSearchQuery = '';

    /**
     * Initialize the application
     */
    const init = () => {
        // Check localStorage availability
        if (!Storage.isAvailable()) {
            alert('localStorage ist nicht verfügbar. Die App funktioniert möglicherweise nicht richtig.');
            return;
        }

        // Initialize UI
        UI.init();

        // Load and apply settings
        loadSettings();

        // Setup event listeners
        setupEventListeners();

        // Render initial notes
        renderNotes();

        console.log('Notizen App initialisiert');
    };

    /**
     * Setup all event listeners
     */
    const setupEventListeners = () => {
        // New note button
        const newNoteBtn = document.getElementById('newNoteBtn');
        if (newNoteBtn) {
            newNoteBtn.addEventListener('click', handleNewNote);
        }

        // Close editor button
        const closeEditorBtn = document.getElementById('closeEditor');
        if (closeEditorBtn) {
            closeEditorBtn.addEventListener('click', handleCloseEditor);
        }

        // Save note button
        const saveNoteBtn = document.getElementById('saveNote');
        if (saveNoteBtn) {
            saveNoteBtn.addEventListener('click', handleSaveNote);
        }

        // Delete note button
        const deleteNoteBtn = document.getElementById('deleteNote');
        if (deleteNoteBtn) {
            deleteNoteBtn.addEventListener('click', handleDeleteNote);
        }

        // Theme toggle button
        const themeToggleBtn = document.getElementById('themeToggle');
        if (themeToggleBtn) {
            themeToggleBtn.addEventListener('click', handleThemeToggle);
        }

        // Search input
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            const debouncedSearch = UI.debounce(handleSearch, 300);
            searchInput.addEventListener('input', (e) => {
                debouncedSearch(e.target.value);
                UI.toggleClearSearch(e.target.value.length > 0);
            });
        }

        // Clear search button
        const clearSearchBtn = document.getElementById('clearSearch');
        if (clearSearchBtn) {
            clearSearchBtn.addEventListener('click', handleClearSearch);
        }

        // Sort select
        const sortSelect = document.getElementById('sortBy');
        if (sortSelect) {
            sortSelect.addEventListener('change', handleSortChange);
        }

        // Modal overlay click
        const modal = document.getElementById('editorModal');
        if (modal) {
            const overlay = modal.querySelector('.modal-overlay');
            if (overlay) {
                overlay.addEventListener('click', handleCloseEditor);
            }
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', handleKeyboardShortcuts);

        // Auto-resize textarea
        const noteContent = document.getElementById('noteContent');
        if (noteContent) {
            noteContent.addEventListener('input', () => {
                UI.autoResizeTextarea(noteContent);
            });
        }
    };

    /**
     * Handle new note creation
     */
    const handleNewNote = () => {
        UI.openEditor(null);
    };

    /**
     * Handle editor close
     */
    const handleCloseEditor = () => {
        const data = UI.getEditorData();

        // If there's content, ask for confirmation
        if (data.title || data.content) {
            if (!data.id) {
                // New note with content
                if (UI.confirm('Möchten Sie die Notiz vor dem Schließen speichern?')) {
                    handleSaveNote();
                    return;
                }
            }
        }

        UI.closeEditor();
    };

    /**
     * Handle note save
     */
    const handleSaveNote = () => {
        const data = UI.getEditorData();

        if (!data.title && !data.content) {
            UI.showToast('Bitte geben Sie einen Titel oder Inhalt ein', 'error');
            return;
        }

        let success = false;

        if (data.id) {
            // Update existing note
            const updated = Notes.updateNote(data.id, {
                title: data.title,
                content: data.content
            });
            success = updated !== null;
        } else {
            // Create new note
            const created = Notes.createNote(data.title, data.content);
            success = created !== null;
        }

        if (success) {
            UI.showToast('Notiz gespeichert', 'success');
            UI.closeEditor();
            renderNotes();
        } else {
            UI.showToast('Fehler beim Speichern der Notiz', 'error');
        }
    };

    /**
     * Handle note deletion
     */
    const handleDeleteNote = () => {
        const data = UI.getEditorData();

        if (!data.id) return;

        if (UI.confirm('Möchten Sie diese Notiz wirklich löschen?')) {
            const success = Notes.deleteNote(data.id);

            if (success) {
                UI.showToast('Notiz gelöscht', 'success');
                UI.closeEditor();
                renderNotes();
            } else {
                UI.showToast('Fehler beim Löschen der Notiz', 'error');
            }
        }
    };

    /**
     * Handle theme toggle
     */
    const handleThemeToggle = () => {
        const currentTheme = UI.getCurrentTheme();
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';

        UI.applyTheme(newTheme);
        Storage.saveSettings({ theme: newTheme });
    };

    /**
     * Handle search
     * @param {string} query - Search query
     */
    const handleSearch = (query) => {
        currentSearchQuery = query;
        renderNotes();
    };

    /**
     * Handle clear search
     */
    const handleClearSearch = () => {
        currentSearchQuery = '';
        UI.clearSearch();
        renderNotes();
    };

    /**
     * Handle sort change
     */
    const handleSortChange = (e) => {
        const sortBy = e.target.value;
        Storage.saveSettings({ sortBy });
        renderNotes();
    };

    /**
     * Handle keyboard shortcuts
     * @param {KeyboardEvent} e - Keyboard event
     */
    const handleKeyboardShortcuts = (e) => {
        // Ctrl/Cmd + N: New note
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            handleNewNote();
        }

        // Ctrl/Cmd + S: Save note (when editor is open)
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            const modal = document.getElementById('editorModal');
            if (modal && modal.classList.contains('active')) {
                e.preventDefault();
                handleSaveNote();
            }
        }

        // Ctrl/Cmd + F: Focus search
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            const searchInput = document.getElementById('searchInput');
            if (searchInput) {
                searchInput.focus();
            }
        }

        // Escape: Close modal
        if (e.key === 'Escape') {
            const modal = document.getElementById('editorModal');
            if (modal && modal.classList.contains('active')) {
                handleCloseEditor();
            }
        }
    };

    /**
     * Render notes with current filters
     */
    const renderNotes = () => {
        const settings = Storage.getSettings();
        const notes = Notes.getAllNotes({
            search: currentSearchQuery,
            sortBy: settings.sortBy || 'updatedAt',
            sortOrder: 'desc'
        });

        UI.renderNotes(notes);
    };

    /**
     * Load and apply settings
     */
    const loadSettings = () => {
        const settings = Storage.getSettings();

        // Apply theme
        UI.applyTheme(settings.theme || 'light');

        // Apply sort
        UI.setSortValue(settings.sortBy || 'updatedAt');
    };

    /**
     * Open editor with specific note
     * @param {string} noteId - Note ID
     */
    const openEditor = (noteId) => {
        const note = Notes.getNoteById(noteId);
        if (note) {
            UI.openEditor(note);
        } else {
            UI.showToast('Notiz nicht gefunden', 'error');
        }
    };

    /**
     * Export all notes
     */
    const exportNotes = () => {
        const data = Storage.exportData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `notizen-backup-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        UI.showToast('Notizen exportiert', 'success');
    };

    /**
     * Import notes
     * @param {File} file - JSON file to import
     */
    const importNotes = (file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const success = Storage.importData(e.target.result);
            if (success) {
                UI.showToast('Notizen importiert', 'success');
                renderNotes();
            } else {
                UI.showToast('Fehler beim Importieren', 'error');
            }
        };
        reader.readAsText(file);
    };

    /**
     * Get app statistics
     * @returns {Object} App statistics
     */
    const getStats = () => {
        return Notes.getStats();
    };

    // Public API
    return {
        init,
        openEditor,
        exportNotes,
        importNotes,
        getStats
    };
})();

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', App.init);
} else {
    App.init();
}

// Make app globally available for debugging and external access
window.app = App;
