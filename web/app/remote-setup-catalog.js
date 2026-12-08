/**
 * Aquanet TV - Catálogo de controles da tela de configuração.
 */
(function () {
    'use strict';

    const { escapeHtml, profileImage } = window.AquanetAppContext;

    function t(key, vars) {
        return window.AquanetI18n.t(key, vars);
    }

    Object.assign(window.RetroTVController.prototype, {
        renderRemoteGateFilters() {
            const box = document.getElementById('remote-gate-filters');
            const api = window.AquanetRemoteProfiles;
            if (!box || !api) return;

            const families = [{ id: 'all', labelKey: 'remote.gate.filter.all' }].concat(api.families());
            const active = this.remoteGateFilter || 'all';
            box.innerHTML = families.map(function (family) {
                const label = t(family.labelKey);
                return `<button type="button" class="remote-gate-filter${family.id === active ? ' active' : ''}" data-gate-filter="${family.id}" data-gate-focus>${escapeHtml(label)}</button>`;
            }).join('');
        },

        renderRemoteGateCatalog() {
            const grid = document.getElementById('remote-gate-grid');
            const api = window.AquanetRemoteProfiles;
            if (!grid || !api) return;

            // A lista tem dezenas de cartões com foto: só reconstrói a grade
            // quando o conteúdo realmente muda (filtro, seleção, idioma).
            const signature = this.remoteGateCatalogKey();
            if (grid.childElementCount && signature === this.remoteGateCatalogSignature) return;
            this.remoteGateCatalogSignature = signature;

            const filter = this.remoteGateFilter || 'all';
            const models = api.list().filter(function (model) {
                return filter === 'all' || model.family === filter;
            });

            if (!models.length) {
                grid.innerHTML = `<p class="remote-gate-empty">${escapeHtml(t('remote.gate.empty'))}</p>`;
                return;
            }

            const detection = this.remoteGateDetection;
            const detectedId = detection && detection.bestId;
            const compatibleKeymap = (detection && detection.bestKeymapId) || this.remoteGateSuggestedKeymap;
            const selectedId = this.remoteGateSelectedId;

            grid.innerHTML = models.map(function (model) {
                const badges = [];
                if (model.id === selectedId) {
                    badges.push(`<span class="remote-gate-badge is-active">${escapeHtml(t('common.active'))}</span>`);
                }
                if (model.id === detectedId) {
                    badges.push(`<span class="remote-gate-badge is-detected">${escapeHtml(t('common.detected'))}</span>`);
                } else if (!detectedId && this.remoteGateSuggestedKeymap && model.likely && model.keymapId === this.remoteGateSuggestedKeymap) {
                    badges.push(`<span class="remote-gate-badge is-suggested">${escapeHtml(t('remote.gate.badge.suggested'))}</span>`);
                } else if (compatibleKeymap && model.keymapId === compatibleKeymap) {
                    badges.push(`<span class="remote-gate-badge is-compatible">${escapeHtml(t('remote.gate.badge.compatible'))}</span>`);
                }

                const brand = model.brand || model.familyLabel || '';
                const name = model.model || model.name;
                return `
                <button type="button" class="remote-gate-model${model.id === selectedId ? ' selected' : ''}" data-gate-model="${model.id}" data-gate-focus title="${escapeHtml(model.description)}">
                    <span class="remote-gate-model-figure"><img src="${escapeHtml(profileImage(model.image))}" alt="" loading="lazy" decoding="async" draggable="false"></span>
                    <span class="remote-gate-model-brand">${escapeHtml(brand)}</span>
                    <span class="remote-gate-model-name">${escapeHtml(name)}</span>
                    <span class="remote-gate-model-badges">${badges.join('')}</span>
                </button>`;
            }, this).join('');
        },

        setRemoteGateFilter(id) {
            this.remoteGateFilter = id || 'all';
            this.renderRemoteGateFilters();
            this.renderRemoteGateCatalog();
            const first = document.querySelector('#remote-gate-grid [data-gate-model]');
            if (first) {
                const list = this.getRemoteGateFocusables();
                this.focusRemoteGate(list.indexOf(first));
            }
        },

        selectRemoteGateModel(id) {
            const api = window.AquanetRemoteProfiles;
            const model = api && api.getProfile(id);
            this.remoteGateSelectedId = id;
            this.setRemoteGateSelection(id);
            this.setRemoteGateStatus(t('remote.gate.modelSelected', { name: model ? model.name : id }));
            const list = this.getRemoteGateFocusables();
            const index = list.findIndex(function (el) {
                return el.getAttribute('data-gate-model') === id;
            });
            if (index !== -1) this.focusRemoteGate(index);
        }
    });
})();
