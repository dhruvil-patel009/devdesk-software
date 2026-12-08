
const taskService = {

    getAll() {
        return window.desktopAPI.getTasks();
    },

    create(task) {
        return window.desktopAPI.addTask(task);
    },

    update(id, task) {
        return window.desktopAPI.editTask({
            id,
            ...task
        });
    },

    updateStatus(id, status) {
        return window.desktopAPI.updateTask({
            id,
            status
        });
    },

    remove(id) {
        return window.desktopAPI.deleteTask(id);
    }

};

export default taskService;