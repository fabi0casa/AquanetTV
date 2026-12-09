/**
 * Aquanet TV - Contas salvas (credenciais por conta).
 */
(function () {
    'use strict';

    const { KEYS, read, write, remove } = window.AquanetStoreIO;

    // A conta ativa é consultada em todo favorito/grade de EPG. Guardar o id
    // evita um JSON.parse de localStorage por chamada.
    let activeId = null;
    let activeIdLoaded = false;

    Object.assign(window.AquanetStore, {
        accountSignature(config) {
            if (!config) return '';
            return [config.type || '', config.server || '', config.username || '', config.m3uUrl || '']
                .join('|')
                .trim()
                .toLowerCase();
        },

        getAccounts() {
            const list = read(KEYS.accounts, []);
            if (!Array.isArray(list)) return [];
            return list.filter(item => item && item.id && item.type);
        },

        saveAccounts(list) {
            const accounts = Array.isArray(list) ? list.filter(item => item && item.id && item.type) : [];
            write(KEYS.accounts, accounts);
            return accounts;
        },

        getActiveAccountId() {
            if (!activeIdLoaded) {
                const id = read(KEYS.activeAccount, null);
                activeId = typeof id === 'string' && id ? id : null;
                activeIdLoaded = true;
            }
            return activeId;
        },

        setActiveAccountId(id) {
            activeId = id ? String(id) : null;
            activeIdLoaded = true;
            if (id) write(KEYS.activeAccount, activeId);
            else remove(KEYS.activeAccount);
        },

        getActiveAccount() {
            const id = this.getActiveAccountId();
            if (!id) return null;
            return this.getAccounts().find(item => item.id === id) || null;
        },

        /**
         * Salva (ou atualiza) a conta usada agora e a deixa ativa.
         * A senha fica guardada para alternar de conta sem digitar de novo.
         */
        upsertAccount(config, accountId) {
            if (!config || !config.type) return null;
            const accounts = this.getAccounts();
            const now = Date.now();
            let account = accountId ? accounts.find(item => item.id === accountId) : null;

            if (!account) {
                const signature = this.accountSignature(config);
                account = accounts.find(item => this.accountSignature(item) === signature) || null;
            }

            if (account) {
                Object.assign(account, config, { lastUsedAt: now });
            } else {
                account = Object.assign({
                    id: `acc_${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`
                }, config, { createdAt: now, lastUsedAt: now });
                accounts.push(account);
            }

            this.saveAccounts(accounts);
            this.setActiveAccountId(account.id);
            return account;
        },

        removeAccount(id) {
            if (!id) return this.getAccounts();
            const accounts = this.saveAccounts(this.getAccounts().filter(item => item.id !== id));
            remove(this.favoritesKeyFor(id));
            if (this.getActiveAccountId() === id) this.setActiveAccountId(null);
            return accounts;
        }
    });
})();
