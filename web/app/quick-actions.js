/**
 * Aquanet TV - Controlador: quick-actions.
 */
(function () {
    'use strict';

    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            toggleQuickActions(force) {
                const el = document.getElementById('quick-actions');
                if (!el) return;
    
                const shouldOpen = typeof force === 'boolean' ? force : el.classList.contains('hidden');
                el.classList.toggle('hidden', !shouldOpen);
                this.isQuickActionsOpen = shouldOpen;
    
                if (shouldOpen) {
                    this.syncQuickActions();
                    this.quickActionsIndex = 0;
                    this.focusQuickAction(0);
                }
            },
    
            syncQuickActions() {
                const list = document.getElementById('quick-actions-list');
                if (!list) return;
                const btn = list.querySelector('[data-quick-action="favorite"], [data-quick-action="schedule"]');
                if (!btn) return;
                const inGuide = Boolean(this.isGuideOpen);
                btn.setAttribute('data-quick-action', inGuide ? 'schedule' : 'favorite');
                btn.innerText = inGuide ? t('banner.hints.schedule') : t('quickActions.favorite');
            },
    
            getQuickActionButtons() {
                const list = document.getElementById('quick-actions-list');
                if (!list) return [];
                const buttons = Array.from(list.querySelectorAll('[data-quick-action]'));
                const close = document.getElementById('btn-quick-actions-close');
                return close ? buttons.concat([close]) : buttons;
            },
    
            focusQuickAction(index) {
                const buttons = this.getQuickActionButtons();
                if (!buttons.length) return;
                this.quickActionsIndex = (index + buttons.length) % buttons.length;
                buttons.forEach((btn, i) => btn.classList.toggle('remote-focused', i === this.quickActionsIndex));
                const current = buttons[this.quickActionsIndex];
                if (current && typeof current.focus === 'function') current.focus();
            },
    
            moveQuickAction(delta) {
                this.focusQuickAction((this.quickActionsIndex || 0) + delta);
            },
    
            activateQuickAction() {
                const buttons = this.getQuickActionButtons();
                const btn = buttons[this.quickActionsIndex || 0];
                if (!btn) return;
                const action = btn.getAttribute('data-quick-action');
                if (action) this.runQuickAction(action);
                else this.toggleQuickActions(false);
            },
    
            runQuickAction(id) {
                this.toggleQuickActions(false);
                switch (id) {
                    case 'vod': this.openVod(); break;
                    case 'playlist': this.openPlaylistModal(); break;
                    case 'favorite': this.toggleFavoriteCurrent(); break;
                    case 'schedule': this.toggleReminderForSelected(); break;
                    case 'guide': this.toggleGuide(); break;
                    case 'mini-guide': this.toggleMiniGuide(); break;
                    case 'settings': this.openSettings('account'); break;
                    default: break;
                }
            }
    });
})();
