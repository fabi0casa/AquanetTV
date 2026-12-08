/**
 * Aquanet TV - Controlador: remote-profile-ui.
 */
(function () {
    'use strict';

    const { profileImage, escapeHtml } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            renderRemoteProfiles() {
                const grid = document.getElementById('remote-profile-grid');
                const api = window.AquanetRemoteProfiles;
                if (!grid || !api) return;
    
                const activeId = this.remoteProfileState.activeId;
                const detectedId = this.remoteProfileState.detectedId;
                const all = api.list();
                const active = all.find(profile => profile.id === activeId) || api.resolveProfile(activeId);
                const keymapId = active && active.keymapId;

                // Configurações mostra a família em uso; o catálogo completo fica
                // na tela "Configurar controle".
                const list = all.filter(profile => profile.id === activeId ||
                    profile.id === 'padrao' ||
                    profile.id === detectedId ||
                    (keymapId && profile.keymapId === keymapId));

                grid.innerHTML = list.map(profile => {
                    const tags = api.capabilityTags(profile)
                        .map(tag => `<span class="remote-profile-tag${tag.on ? '' : ' off'}">${escapeHtml(tag.label)}</span>`)
                        .join('');
                    const badges = [];
                    if (profile.id === activeId) badges.push(`<span class="remote-profile-badge is-active">${escapeHtml(t('common.active'))}</span>`);
                    if (profile.id === detectedId) badges.push(`<span class="remote-profile-badge is-detected">${escapeHtml(t('common.detected'))}</span>`);
                    return `
                    <button type="button" class="remote-profile-card${profile.id === activeId ? ' active' : ''}" data-remote-profile="${profile.id}" title="${escapeHtml(profile.description)}">
                        <span class="remote-profile-figure">
                            <img class="remote-profile-img" src="${escapeHtml(profileImage(profile.image))}" alt="${escapeHtml(profile.name)}">
                        </span>
                        <span class="remote-profile-head">
                            <span class="remote-profile-name">${escapeHtml(profile.name)}</span>
                            ${badges.join('')}
                        </span>
                        <span class="remote-profile-tags">${tags}</span>
                    </button>`;
                }).join('');
    
                grid.querySelectorAll('[data-remote-profile]').forEach(btn => {
                    btn.addEventListener('click', () => this.applyRemoteProfile(btn.getAttribute('data-remote-profile'), { source: 'manual' }));
                });
    
                this.renderRemoteProfileStatus();
            },
    
            renderRemoteProfileStatus() {
                const el = document.getElementById('remote-profile-status');
                const api = window.AquanetRemoteProfiles;
                if (!el || !api) return;
    
                const profile = this.remoteProfile || api.resolveProfile(this.remoteProfileState.activeId);
                if (!profile) return;
    
                const parts = [t('remote.profile.active', { name: profile.name })];
                if (profile.fallback) parts.push(t('remote.profile.fallback'));

                if (this.remoteProfileState.detectedId) {
                    const detected = api.getProfile(this.remoteProfileState.detectedId);
                    if (detected) {
                        const when = this.remoteProfileState.detectedAt
                            ? window.AquanetI18n.formatDate(new Date(this.remoteProfileState.detectedAt), { year: 'numeric', month: '2-digit', day: '2-digit' })
                            : '';
                        parts.push(when
                            ? t('remote.profile.detectedAt', { name: detected.name, date: when })
                            : t('remote.profile.detected', { name: detected.name }));
                    }
                }
    
                el.innerText = parts.join(' • ');
                el.classList.toggle(
                    'needs-review',
                    Boolean(this.remoteProfileState.detectedId && this.remoteProfileState.detectedId !== this.remoteProfileState.activeId)
                );
            }
    });
})();
