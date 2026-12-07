
const noteService = {

    getAll() {
        return window.desktopAPI.getNotes();
    },

    create(note) {
        return window.desktopAPI.addNote(note);
    },

    update(id, note) {
        return window.desktopAPI.editNote({
            ...note,
            id
        });
    },

    pin(id, isPinned) {
        return window.desktopAPI.pinNote({
            id,
            pinned: Boolean(isPinned)
        });
    },

    remove(id) {
        return window.desktopAPI.deleteNote(id);
    }

};

export default noteService;
