/**
 * Aquanet TV - Controlador: settings-remote-list.
 */
(function () {
    'use strict';

    const { REMOTE_ACTIONS, escapeHtml } = window.AquanetAppContext;

    Object.assign(window.RetroTVController.prototype, {
            renderRemoteList() {
                const container = document.getElementById('settings-remote-list');
                if (!container) return;
    
                container.innerHTML = REMOTE_ACTIONS.map(action => {
                    const available = this.isActionAvailable(action.id);
                    const hint = available
                        ? (action.hint || '')
                        : `${action.hint || ''} • seu controle não tem esta tecla`;
                    return `
                    <div class="remote-map-row${available ? '' : ' unavailable'}">
                        <div class="remote-map-label">
                            <span class="remote-map-action">${escapeHtml(action.label)}</span>
                            <span class="remote-map-hint">${escapeHtml(hint)}</span>
                        </div>
                        <span class="remote-map-key">${escapeHtml(this.getBindingLabel(action.id))}</span>
                        <div class="remote-map-buttons">
                            <button type="button" data-remap="${action.id}">Remapear</button>
                            <button type="button" data-remap-reset="${action.id}">Padrão</button>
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
                            status.innerText = `Pressione a nova tecla do controle para a ação "${label}". Voltar cancela.`;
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
                            status.innerText = `Ação "${this.getActionLabel(id)}" restaurada para o padrão.`;
                        }
                    });
                });
    
                if (this.isSettingsOpen && this.settingsTab === 'remote') {
                    this.focusSettingsIndex();
                }
            }
    });
})();
