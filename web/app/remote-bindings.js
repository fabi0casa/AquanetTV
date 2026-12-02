/**
 * Aquanet TV - Controlador: remote-bindings.
 */
(function () {
    'use strict';

    const { REMOTE_ACTIONS } = window.AquanetAppContext;

    Object.assign(window.RetroTVController.prototype, {
            getActionLabel(id) {
                const action = REMOTE_ACTIONS.find(item => item.id === id);
                return action ? action.label : id;
            },
    
            getBindingLabel(actionId) {
                if (!this.isActionAvailable(actionId)) return 'Sem tecla';
    
                const binding = this.remoteMap[actionId];
                if (binding) {
                    if (binding.key) return binding.key;
                    if (binding.code) return `Código ${binding.code}`;
                }
    
                const profileLabels = (this.remoteProfile && this.remoteProfile.keyLabels) || {};
                if (profileLabels[actionId]) return profileLabels[actionId];
    
                const def = this.defaultBindingFor(actionId);
                return def || 'Padrão';
            },
    
            defaultBindingFor(actionId) {
                const table = {
                    up: 'ArrowUp / 19', down: 'ArrowDown / 20', left: 'ArrowLeft / 21', right: 'ArrowRight / 22',
                    ok: 'Enter / 23', back: 'Escape / 4', ch_up: 'ChannelUp / 166', ch_down: 'ChannelDown / 167',
                    vol_up: '+ / 24', vol_down: '- / 25', mute: 'M / 164', info: 'I / 165',
                    guide: 'G / 172', play_pause: 'Space / 85', red: 'F1 / 183', green: 'F2 / 184',
                    yellow: 'F3 / 185', blue: 'F4 / 186', settings: 'S'
                };
                return table[actionId] || '';
            },
    
            startRemoteTest() {
                this.cancelRemoteDetection({ silent: true });
                this.remoteTestMode = true;
                this.remapAction = null;
                const status = document.getElementById('remote-test-status');
                if (status) {
                    status.classList.add('active');
                    status.innerText = 'Modo de teste ativo. Pressione qualquer tecla do controle remoto para ver o evento detectado.';
                }
            },
    
            resetRemoteMap() {
                this.remoteMap = {};
                this.persistRemoteOverrides();
                this.remoteTestMode = false;
                this.remapAction = null;
                this.renderRemoteList();
                const status = document.getElementById('remote-test-status');
                if (status) {
                    status.classList.remove('active');
                    status.innerText = 'Mapeamento restaurado para o padrão.';
                }
            }
    });
})();
