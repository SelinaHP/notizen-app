/**
 * Notes Module
 * Handles note CRUD operations and business logic
 */

const Notes = (() => {
    /**
     * Generate a unique ID
     * @returns {string} Unique identifier
     */
    const generateId = () => {
        // Use crypto.randomUUID if available, otherwise fallback
        if (typeof crypto !== 'undefined' && crypto.randomUUID) {
            return crypto.randomUUID();
        }
        // Fallback UUID v4 generator
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    };

    /**
     * Create a new note
     * @param {string} title - Note title
     * @param {string} content - Note content
     * @returns {Object} The created note object
     */
    const createNote = (title = '', content = '') => {
        const now = Date.now();
        const note = {
            id: generateId(),
            title: title.trim() || 'Unbenannte Notiz',
            content: content.trim(),
            createdAt: now,
            updatedAt: now,
            tags: []
        };

        if (Storage.saveNote(note)) {
            return note;
        }
        return null;
    };

    /**
     * Update an existing note
     * @param {string} id - Note ID
     * @param {Object} updates - Object with fields to update
     * @returns {Object|null} Updated note or null
     */
    const updateNote = (id, updates) => {
        const note = Storage.getNoteById(id);
        if (!note) {
            return null;
        }

        // Update fields
        const updatedNote = {
            ...note,
            ...updates,
            updatedAt: Date.now()
        };

        // Ensure title is not empty
        if (!updatedNote.title.trim()) {
            updatedNote.title = 'Unbenannte Notiz';
        }

        if (Storage.saveNote(updatedNote)) {
            return updatedNote;
        }
        return null;
    };

    /**
     * Delete a note
     * @param {string} id - Note ID
     * @returns {boolean} Success status
     */
    const deleteNote = (id) => {
        return Storage.deleteNote(id);
    };

    /**
     * Get all notes
     * @param {Object} options - Filter and sort options
     * @returns {Array} Array of notes
     */
    const getAllNotes = (options = {}) => {
        let notes = Storage.getAllNotes();

        // Filter by search query
        if (options.search) {
            const query = options.search.toLowerCase();
            notes = notes.filter(note =>
                note.title.toLowerCase().includes(query) ||
                note.content.toLowerCase().includes(query)
            );
        }

        // Filter by tags
        if (options.tags && options.tags.length > 0) {
            notes = notes.filter(note =>
                options.tags.some(tag => note.tags.includes(tag))
            );
        }

        // Sort notes
        const sortBy = options.sortBy || 'updatedAt';
        const sortOrder = options.sortOrder || 'desc';

        notes.sort((a, b) => {
            let compareValue = 0;

            switch (sortBy) {
                case 'title':
                    compareValue = a.title.localeCompare(b.title);
                    break;
                case 'createdAt':
                    compareValue = a.createdAt - b.createdAt;
                    break;
                case 'updatedAt':
                default:
                    compareValue = a.updatedAt - b.updatedAt;
                    break;
            }

            return sortOrder === 'asc' ? compareValue : -compareValue;
        });

        return notes;
    };

    /**
     * Get a single note by ID
     * @param {string} id - Note ID
     * @returns {Object|null} Note object or null
     */
    const getNoteById = (id) => {
        return Storage.getNoteById(id);
    };

    /**
     * Search notes
     * @param {string} query - Search query
     * @returns {Array} Filtered notes
     */
    const searchNotes = (query) => {
        return getAllNotes({ search: query });
    };

    /**
     * Get notes statistics
     * @returns {Object} Statistics object
     */
    const getStats = () => {
        const notes = Storage.getAllNotes();
        return {
            total: notes.length,
            totalCharacters: notes.reduce((sum, note) => sum + note.content.length, 0),
            averageLength: notes.length > 0
                ? Math.round(notes.reduce((sum, note) => sum + note.content.length, 0) / notes.length)
                : 0
        };
    };

    /**
     * Validate note data
     * @param {Object} note - Note object to validate
     * @returns {boolean} Validation result
     */
    const validateNote = (note) => {
        if (!note || typeof note !== 'object') {
            return false;
        }

        // Required fields
        if (!note.id || !note.createdAt || !note.updatedAt) {
            return false;
        }

        // Optional fields with defaults
        if (typeof note.title !== 'string') {
            note.title = 'Unbenannte Notiz';
        }

        if (typeof note.content !== 'string') {
            note.content = '';
        }

        if (!Array.isArray(note.tags)) {
            note.tags = [];
        }

        return true;
    };

    /**
     * Format date for display
     * @param {number} timestamp - Unix timestamp
     * @returns {string} Formatted date string
     */
    const formatDate = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) {
            return 'Gerade eben';
        } else if (diffMins < 60) {
            return `vor ${diffMins} Min.`;
        } else if (diffHours < 24) {
            return `vor ${diffHours} Std.`;
        } else if (diffDays < 7) {
            return `vor ${diffDays} Tag${diffDays > 1 ? 'en' : ''}`;
        } else {
            return date.toLocaleDateString('de-DE', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        }
    };

    /**
     * Format full date for display
     * @param {number} timestamp - Unix timestamp
     * @returns {string} Formatted date string
     */
    const formatFullDate = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleString('de-DE', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    /**
     * Get word count from text
     * @param {string} text - Text to count words
     * @returns {number} Word count
     */
    const getWordCount = (text) => {
        return text.trim().split(/\s+/).filter(word => word.length > 0).length;
    };

    // Public API
    return {
        createNote,
        updateNote,
        deleteNote,
        getAllNotes,
        getNoteById,
        searchNotes,
        getStats,
        validateNote,
        formatDate,
        formatFullDate,
        getWordCount
    };
})();
