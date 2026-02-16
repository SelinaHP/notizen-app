/**
 * Storage Module
 * Handles all localStorage operations for the notes app
 */

const Storage = (() => {
    const STORAGE_KEY = 'notizen-app-data';

    /**
     * Get all data from localStorage
     * @returns {Object} The app data with notes and settings
     */
    const getData = () => {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (data) {
                return JSON.parse(data);
            }
            return {
                notes: [],
                settings: {
                    theme: 'light',
                    sortBy: 'updatedAt',
                    sortOrder: 'desc'
                }
            };
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return {
                notes: [],
                settings: {
                    theme: 'light',
                    sortBy: 'updatedAt',
                    sortOrder: 'desc'
                }
            };
        }
    };

    /**
     * Save data to localStorage
     * @param {Object} data - The data to save
     * @returns {boolean} Success status
     */
    const saveData = (data) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            // Check if quota exceeded
            if (error.name === 'QuotaExceededError') {
                alert('Speicherplatz voll! Bitte löschen Sie einige Notizen.');
            }
            return false;
        }
    };

    /**
     * Get all notes
     * @returns {Array} Array of note objects
     */
    const getAllNotes = () => {
        const data = getData();
        return data.notes || [];
    };

    /**
     * Get a note by ID
     * @param {string} id - The note ID
     * @returns {Object|null} The note object or null
     */
    const getNoteById = (id) => {
        const notes = getAllNotes();
        return notes.find(note => note.id === id) || null;
    };

    /**
     * Save a note (create or update)
     * @param {Object} note - The note object
     * @returns {boolean} Success status
     */
    const saveNote = (note) => {
        const data = getData();
        const existingIndex = data.notes.findIndex(n => n.id === note.id);

        if (existingIndex >= 0) {
            // Update existing note
            data.notes[existingIndex] = note;
        } else {
            // Add new note
            data.notes.push(note);
        }

        return saveData(data);
    };

    /**
     * Delete a note by ID
     * @param {string} id - The note ID
     * @returns {boolean} Success status
     */
    const deleteNote = (id) => {
        const data = getData();
        data.notes = data.notes.filter(note => note.id !== id);
        return saveData(data);
    };

    /**
     * Get app settings
     * @returns {Object} Settings object
     */
    const getSettings = () => {
        const data = getData();
        return data.settings || {
            theme: 'light',
            sortBy: 'updatedAt',
            sortOrder: 'desc'
        };
    };

    /**
     * Save app settings
     * @param {Object} settings - Settings object
     * @returns {boolean} Success status
     */
    const saveSettings = (settings) => {
        const data = getData();
        data.settings = { ...data.settings, ...settings };
        return saveData(data);
    };

    /**
     * Export all data as JSON
     * @returns {string} JSON string of all data
     */
    const exportData = () => {
        const data = getData();
        return JSON.stringify(data, null, 2);
    };

    /**
     * Import data from JSON
     * @param {string} jsonString - JSON string to import
     * @returns {boolean} Success status
     */
    const importData = (jsonString) => {
        try {
            const data = JSON.parse(jsonString);
            // Validate data structure
            if (!data.notes || !Array.isArray(data.notes)) {
                throw new Error('Ungültiges Datenformat');
            }
            return saveData(data);
        } catch (error) {
            console.error('Error importing data:', error);
            alert('Fehler beim Importieren der Daten. Bitte überprüfen Sie das Format.');
            return false;
        }
    };

    /**
     * Clear all data
     * @returns {boolean} Success status
     */
    const clearAll = () => {
        try {
            localStorage.removeItem(STORAGE_KEY);
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    };

    /**
     * Check localStorage availability
     * @returns {boolean} Whether localStorage is available
     */
    const isAvailable = () => {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (error) {
            return false;
        }
    };

    // Public API
    return {
        getAllNotes,
        getNoteById,
        saveNote,
        deleteNote,
        getSettings,
        saveSettings,
        exportData,
        importData,
        clearAll,
        isAvailable
    };
})();
