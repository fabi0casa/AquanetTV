/**
 * Aquanet TV - Lembretes de programação.
 */
(function () {
    'use strict';

    const { KEYS, read, write } = window.AquanetStoreIO;

    Object.assign(window.AquanetStore, {
        getReminders() {
            const list = read(KEYS.reminders, []);
            return Array.isArray(list) ? list : [];
        },

        saveReminders(list) {
            write(KEYS.reminders, Array.isArray(list) ? list : []);
            return this.getReminders();
        },

        getReminderKey(reminder) {
            if (!reminder) return '';
            return [reminder.channelKey || '', reminder.start || '', reminder.title || ''].join('|');
        },

        isReminderSet(reminder) {
            const key = this.getReminderKey(reminder);
            return this.getReminders().some(item => this.getReminderKey(item) === key);
        },

        toggleReminder(reminder) {
            if (!reminder || !reminder.channelKey || !reminder.start) return false;
            const key = this.getReminderKey(reminder);
            const list = this.getReminders();
            const idx = list.findIndex(item => this.getReminderKey(item) === key);
            if (idx === -1) {
                list.push(Object.assign({}, reminder, { id: key, notified: false }));
                this.saveReminders(list);
                return true;
            }
            list.splice(idx, 1);
            this.saveReminders(list);
            return false;
        },

        removeReminder(id) {
            const list = this.getReminders().filter(item => item.id !== id && this.getReminderKey(item) !== id);
            this.saveReminders(list);
            return list;
        },

        pruneReminders(nowMs) {
            const now = Number(nowMs) || Date.now();
            const list = this.getReminders().filter(item => {
                const stop = new Date(item.stop || item.start).getTime();
                return Number.isFinite(stop) ? stop > now - 5 * 60 * 1000 : true;
            });
            this.saveReminders(list);
            return list;
        }
    });
})();
