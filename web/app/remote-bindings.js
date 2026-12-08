/**
 * Aquanet TV - Controlador: remote-bindings.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            getActionLabel(id) {
                const action = window.AquanetAppContext.REMOTE_ACTIONS.find(item => item.id === id);
                return action ? action.label : id;
            },
    
            getBindingLabel(actionId) {
                const { t } = window.AquanetI18n;
                if (!this.isActionAvailable(actionId)) return t('remote.test.noKey');
    
                const binding = this.remoteMap[actionId];
                if (binding) {
                    if (binding.key) return binding.key;
                    if (binding.code) return t('remote.test.code', { code: binding.code });
                }
    
                const profileLabels = (this.remoteProfile && this.remoteProfile.keyLabels) || {};
                if (profileLabels[actionId]) return profileLabels[actionId];
    
                const def = this.defaultBindingFor(actionId);
                return def || t('remote.test.default');
            },
    
            defaultBindingFor(actionId) {
                const api = window.AquanetRemoteProfiles;
                const binding = api && typeof api.bindingFor === 'function'
                    ? api.bindingFor(this.remoteProfile, actionId)
                    : null;
                if (binding) {
                    const keys = binding.keys && binding.keys.length
                        ? binding.keys : (binding.key ? [binding.key] : []);
                    const codes = binding.codes && binding.codes.length
                        ? binding.codes : (binding.code ? [binding.code] : []);
                    const parts = [];
                    if (keys.length) parts.push(keys[0]);
                    if (codes.length) parts.push(String(codes[0]));
                    if (parts.length) return parts.join(' / ');
                }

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
                    status.innerText = window.AquanetI18n.t('remote.test.active');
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
                    status.innerText = window.AquanetI18n.t('remote.test.reset');
                }
            }
    });
})();
