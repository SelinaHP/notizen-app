/**
 * UI Module
 * Handles all UI rendering and DOM manipulation
 */

const UI = (() => {
    // DOM Elements
    const elements = {
        notesGrid: null,
        emptyState: null,
        notesCount: null,
        editorModal: null,
        noteTitle: null,
        noteContent: null,
        noteMeta: null,
        deleteNoteBtn: null,
        toast: null
    };

    /**
     * Initialize UI elements
     */
    const init = () => {
        elements.notesGrid = document.getElementById('notesGrid');
        elements.emptyState = document.getElementById('emptyState');
        elements.notesCount = document.getElementById('notesCount');
        elements.editorModal = document.getElementById('editorModal');
        elements.noteTitle = document.getElementById('noteTitle');
        elements.noteContent = document.getElementById('noteContent');
        elements.noteMeta = document.getElementById('noteMeta');
        elements.deleteNoteBtn = document.getElementById('deleteNote');
        elements.toast = document.getElementById('toast');
    };

    /**
     * Render all notes
     * @param {Array} notes - Array of note objects
     */
    const renderNotes = (notes) => {
        if (!elements.notesGrid) return;

        // Clear grid
        elements.notesGrid.innerHTML = '';

        // Show/hide empty state
        if (notes.length === 0) {
            elements.emptyState.classList.add('active');
            elements.notesGrid.style.display = 'none';
        } else {
            elements.emptyState.classList.remove('active');
            elements.notesGrid.style.display = 'grid';

            // Render each note
            notes.forEach(note => {
                const noteCard = createNoteCard(note);
                elements.notesGrid.appendChild(noteCard);
            });
        }

        // Update count
        updateNotesCount(notes.length);
    };

    /**
     * Create a note card element
     * @param {Object} note - Note object
     * @returns {HTMLElement} Note card element
     */
    const createNoteCard = (note) => {
        const card = document.createElement('article');
        card.className = 'note-card';
        card.setAttribute('data-note-id', note.id);
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');

        // Truncate content for preview
        const contentPreview = note.content.length > 150
            ? note.content.substring(0, 150) + '...'
            : note.content || 'Keine Inhalte';

        card.innerHTML = `
            <h3 class="note-card-title">${escapeHtml(note.title)}</h3>
            <p class="note-card-content">${escapeHtml(contentPreview)}</p>
            <div class="note-card-meta">
                <span>${Notes.formatDate(note.updatedAt)}</span>
                <span>${Notes.getWordCount(note.content)} Wörter</span>
            </div>
        `;

        // Add click event
        card.addEventListener('click', () => {
            window.app.openEditor(note.id);
        });

        // Add keyboard support
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                window.app.openEditor(note.id);
            }
        });

        return card;
    };

    /**
     * Update notes count display
     * @param {number} count - Number of notes
     */
    const updateNotesCount = (count) => {
        if (!elements.notesCount) return;
        elements.notesCount.textContent = `${count} ${count === 1 ? 'Notiz' : 'Notizen'}`;
    };

    /**
     * Open note editor
     * @param {Object|null} note - Note object or null for new note
     */
    const openEditor = (note = null) => {
        if (!elements.editorModal) return;

        // Store current note ID
        elements.editorModal.dataset.noteId = note ? note.id : '';

        // Populate fields
        if (note) {
            elements.noteTitle.value = note.title;
            elements.noteContent.value = note.content;
            elements.noteMeta.textContent = `Erstellt: ${Notes.formatFullDate(note.createdAt)} • Geändert: ${Notes.formatFullDate(note.updatedAt)}`;
            elements.deleteNoteBtn.style.display = 'flex';
        } else {
            elements.noteTitle.value = '';
            elements.noteContent.value = '';
            elements.noteMeta.textContent = '';
            elements.deleteNoteBtn.style.display = 'none';
        }

        // Show modal
        elements.editorModal.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Focus title input
        setTimeout(() => {
            elements.noteTitle.focus();
        }, 100);
    };

    /**
     * Close note editor
     */
    const closeEditor = () => {
        if (!elements.editorModal) return;

        elements.editorModal.classList.remove('active');
        document.body.style.overflow = '';

        // Clear fields
        elements.noteTitle.value = '';
        elements.noteContent.value = '';
        elements.noteMeta.textContent = '';
        elements.editorModal.dataset.noteId = '';
    };

    /**
     * Get current editor note data
     * @returns {Object} Note data from editor
     */
    const getEditorData = () => {
        return {
            id: elements.editorModal.dataset.noteId || null,
            title: elements.noteTitle.value.trim(),
            content: elements.noteContent.value.trim()
        };
    };

    /**
     * Show toast notification
     * @param {string} message - Message to display
     * @param {string} type - Toast type (success, error, info)
     */
    const showToast = (message, type = 'info') => {
        if (!elements.toast) return;

        // Set message
        elements.toast.textContent = message;

        // Set type
        elements.toast.className = 'toast show ' + type;

        // Auto hide after 3 seconds
        setTimeout(() => {
            hideToast();
        }, 3000);
    };

    /**
     * Hide toast notification
     */
    const hideToast = () => {
        if (!elements.toast) return;
        elements.toast.classList.remove('show');
    };

    /**
     * Escape HTML to prevent XSS
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    const escapeHtml = (text) => {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    };

    /**
     * Show confirmation dialog
     * @param {string} message - Confirmation message
     * @returns {boolean} User confirmation
     */
    const confirm = (message) => {
        return window.confirm(message);
    };

    /**
     * Apply theme
     * @param {string} theme - Theme name (light/dark)
     */
    const applyTheme = (theme) => {
        document.documentElement.setAttribute('data-theme', theme);
    };

    /**
     * Get current theme
     * @returns {string} Current theme
     */
    const getCurrentTheme = () => {
        return document.documentElement.getAttribute('data-theme') || 'light';
    };

    /**
     * Highlight search terms in text
     * @param {string} text - Text to highlight
     * @param {string} query - Search query
     * @returns {string} Text with highlighted terms
     */
    const highlightSearchTerms = (text, query) => {
        if (!query) return escapeHtml(text);

        const escapedText = escapeHtml(text);
        const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${escapedQuery})`, 'gi');

        return escapedText.replace(regex, '<mark>$1</mark>');
    };

    /**
     * Debounce function
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in ms
     * @returns {Function} Debounced function
     */
    const debounce = (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    };

    /**
     * Auto-resize textarea
     * @param {HTMLTextAreaElement} textarea - Textarea element
     */
    const autoResizeTextarea = (textarea) => {
        textarea.style.height = 'auto';
        textarea.style.height = textarea.scrollHeight + 'px';
    };

    /**
     * Get sort value from UI
     * @returns {string} Selected sort option
     */
    const getSortValue = () => {
        const sortSelect = document.getElementById('sortBy');
        return sortSelect ? sortSelect.value : 'updatedAt';
    };

    /**
     * Set sort value in UI
     * @param {string} value - Sort value
     */
    const setSortValue = (value) => {
        const sortSelect = document.getElementById('sortBy');
        if (sortSelect) {
            sortSelect.value = value;
        }
    };

    /**
     * Show/hide search clear button
     * @param {boolean} show - Whether to show the button
     */
    const toggleClearSearch = (show) => {
        const clearBtn = document.getElementById('clearSearch');
        if (clearBtn) {
            clearBtn.style.display = show ? 'flex' : 'none';
        }
    };

    /**
     * Get search input value
     * @returns {string} Search query
     */
    const getSearchValue = () => {
        const searchInput = document.getElementById('searchInput');
        return searchInput ? searchInput.value.trim() : '';
    };

    /**
     * Clear search input
     */
    const clearSearch = () => {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.value = '';
            toggleClearSearch(false);
        }
    };

    // Public API
    return {
        init,
        renderNotes,
        createNoteCard,
        updateNotesCount,
        openEditor,
        closeEditor,
        getEditorData,
        showToast,
        hideToast,
        confirm,
        applyTheme,
        getCurrentTheme,
        highlightSearchTerms,
        debounce,
        autoResizeTextarea,
        getSortValue,
        setSortValue,
        toggleClearSearch,
        getSearchValue,
        clearSearch
    };
})();
