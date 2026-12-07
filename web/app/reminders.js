/**
 * Aquanet TV - Controlador: reminders.
 */
(function () {
    'use strict';

    const { formatDateFull } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            startReminderLoop() {
                this.store.pruneReminders(Date.now());
                if (this.reminderLoop) clearInterval(this.reminderLoop);
                this.reminderLoop = setInterval(() => this.checkReminders(), 10000);
                this.checkReminders();
            },
    
            checkReminders() {
                if (this.isReminderOpen) return;
                const now = Date.now();
                const reminders = this.store.getReminders();
                let updated = false;
    
                for (const reminder of reminders) {
                    const start = new Date(reminder.start).getTime();
                    if (!Number.isFinite(start)) continue;
                    if (reminder.notified) continue;
                    if (now >= start && now <= start + 5 * 60 * 1000) {
                        reminder.notified = true;
                        updated = true;
                        this.store.saveReminders(reminders);
                        this.showReminderPopup(reminder);
                        break;
                    }
                }
    
                if (updated) this.renderRemindersList();
            },
    
            toggleReminderForSelected() {
                const selected = this.getSelectedProgram();
                if (!selected) return;
    
                const { channel, program } = selected;
                const startMs = new Date(program.start).getTime();
                if (!Number.isFinite(startMs) || startMs < Date.now() - 60 * 1000) return;
    
                const reminder = {
                    channelKey: channel.key,
                    channelName: channel.name,
                    channelNumber: channel.id,
                    title: program.title,
                    start: program.start,
                    stop: program.stop
                };
    
                this.store.toggleReminder(reminder);
                this.buildEPGGrid();
                this.updateEPGSelection();
                this.renderRemindersList();
            },
    
            showReminderPopup(reminder) {
                if (!this.reminderPopup) return;
                this.activeReminder = reminder;
                this.isReminderOpen = true;
                this.reminderFocusIndex = 0;
    
                const title = document.getElementById('reminder-title');
                const channel = document.getElementById('reminder-channel');
                const time = document.getElementById('reminder-time');
    
                if (title) title.innerText = reminder.title || t('reminders.program');
                if (channel) channel.innerText = `${reminder.channelNumber || ''} ${reminder.channelName || ''}`.trim();
                if (time) time.innerText = formatDateFull(reminder.start);
    
                this.reminderPopup.classList.remove('hidden');
                this.reminderFocusIndex = 0;
                this.applyReminderFocus();
            },
    
            applyReminderFocus() {
                const watch = document.getElementById('reminder-watch');
                const dismiss = document.getElementById('reminder-dismiss');
                if (watch) watch.classList.toggle('remote-focused', this.reminderFocusIndex === 0);
                if (dismiss) dismiss.classList.toggle('remote-focused', this.reminderFocusIndex === 1);
                const el = this.reminderFocusIndex === 0 ? watch : dismiss;
                if (el && el.focus) el.focus();
            },
    
            moveReminderFocus(delta) {
                this.reminderFocusIndex = this.reminderFocusIndex === 0 ? 1 : 0;
                this.applyReminderFocus();
            },
    
            activateReminderFocus() {
                if (this.reminderFocusIndex === 0) this.watchReminder();
                else this.hideReminderPopup();
            },
    
            hideReminderPopup() {
                if (!this.reminderPopup) return;
                this.reminderPopup.classList.add('hidden');
                this.isReminderOpen = false;
                this.activeReminder = null;
            },
    
            watchReminder() {
                const reminder = this.activeReminder;
                this.hideReminderPopup();
                if (!reminder) return;
                this.tuneChannelByKey(reminder.channelKey, true);
            },
    
            tuneChannelByKey(key, play) {
                if (!key) return;
                let ch = this.channels.find(item => item.key === key);
                if (!ch) {
                    ch = this.channels.find(item => item.number !== 0 && item.key && item.key.indexOf(key) !== -1);
                }
                if (!ch) return;
                const idx = this.channels.indexOf(ch);
                if (idx !== -1) this.tuneChannelByIndex(idx, play !== false);
            }
    });
})();
