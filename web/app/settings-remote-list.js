/**
 * Aquanet TV - Controlador: settings-remote-list.
 */
(function () {
    'use strict';

    const { escapeHtml } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            renderRemoteList() {
                const container = document.getElementById('settings-remote-list');
                if (!container) return;
    
                container.innerHTML = window.AquanetAppContext.REMOTE_ACTIONS.map(action => {
                    const available = this.isActionAvailable(action.id);
                    const hint = available
                        ? (action.hint || '')
                        : `${action.hint || ''} • ${t('remote.test.unavailableKey')}`;
                    return `
                    <div class="remote-map-row${available ? '' : ' unavailable'}">
                        <div class="remote-map-label">
                            <span class="remote-map-action">${escapeHtml(action.label)}</span>
                            <span class="remote-map-hint">${escapeHtml(hint)}</span>
                        </div>
                        <span class="remote-map-key">${escapeHtml(this.getBindingLabel(action.id))}</span>
                        <div class="remote-map-buttons">
                            <button type="button" data-remap="${action.id}">${escapeHtml(t('remote.test.remapBtn'))}</button>
                            <button type="button" data-remap-reset="${action.id}">${escapeHtml(t('remote.test.resetBtn'))}</button>
                        </div>
                    </div>
                `;
                }).join('');
    
                container.querySelectorAll('[data-remap]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        this.remapAction = btn.getAttribute('data-remap');
                        this.remoteTestMode = false;
                        const status = document.getElementById('remote-test-status');
                        const label = this.getActionLabel(this.remapAction);
                        if (status) {
                            status.classList.add('active');
                            status.innerText = t('remote.test.pressNewKey', { label: label });
                        }
                    });
                });
    
                container.querySelectorAll('[data-remap-reset]').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const id = btn.getAttribute('data-remap-reset');
                        delete this.remoteMap[id];
                        this.persistRemoteOverrides();
                        this.remapAction = null;
                        this.renderRemoteList();
                        const status = document.getElementById('remote-test-status');
                        if (status) {
                            status.classList.add('active');
                            status.innerText = t('remote.test.actionRestored', { label: this.getActionLabel(id) });
                        }
                    });
                });
    
                if (this.isSettingsOpen && this.settingsTab === 'remote') {
                    this.focusSettingsIndex();
                }
            }
    });
})();
