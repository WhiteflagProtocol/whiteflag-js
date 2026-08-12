'use strict';
export { WfOriginator };
import { WfKeyType, WfRuntimeError } from '@whiteflagprotocol/common';
import { KeyStoreAccess, getWfKeyId } from '@whiteflagprotocol/crypto';
import { DataItem, u8aToHex } from '@whiteflagprotocol/util';
import { b64ToStr, hexToU8a, jsonToObj } from '@whiteflagprotocol/util';
const wfKeystore = KeyStoreAccess.getInstance();
class WfOriginator extends DataItem {
    #data;
    constructor(data, id) {
        const ddat = Symbol('WfOriginator');
        super(data, id, ddat);
        this.#data = super.getDataReference(ddat);
    }
    get name() {
        return this.#data.name;
    }
    get accounts() {
        return this.listAccounts();
    }
    static create(name) {
        return new this({
            name: name,
            accounts: []
        });
    }
    static deserialize(data, id) {
        return this.fromJson(b64ToStr(data), id);
    }
    static fromJson(data, id) {
        return this.fromObject(jsonToObj(data), id);
    }
    static fromObject(data, id) {
        return new this(data, id);
    }
    setName(name) {
        return this.#data.name = name;
    }
    getName() {
        return this.#data.name;
    }
    addAccount(address) {
        if (this.ownsAccount(address)) {
            return +this.#data.accounts.length;
        }
        return +this.#data.accounts.push(address);
    }
    listAccounts() {
        return Array.from(this.#data.accounts);
    }
    ownsAccount(address) {
        return this.#data.accounts.includes(address);
    }
    async storePSK(psk) {
        const secretId = await getWfKeyId(WfKeyType.ENCRYPT_PSK, this.id);
        this.#data.pskId = await storeSecret(secretId, psk);
        return !!this.#data.pskId;
    }
    async getPSK() {
        if (!this.#data.pskId)
            return null;
        return await getSecret(this.#data.pskId);
    }
    async removePSK() {
        if (this.#data.pskId)
            return wfKeystore.removeKey(this.#data.pskId);
        return false;
    }
    async storePSS(pss) {
        const secretId = await getWfKeyId(WfKeyType.AUTH_PSS, this.id);
        this.#data.pssId = await storeSecret(secretId, pss);
        return !!this.#data.pssId;
    }
    async getPSS() {
        if (!this.#data.pssId)
            return null;
        return await getSecret(this.#data.pssId);
    }
    async removePSS() {
        if (this.#data.pssId)
            return wfKeystore.removeKey(this.#data.pssId);
        return false;
    }
}
async function getSecret(secretId) {
    const secret = await wfKeystore.getKey(secretId);
    if (!secret)
        return null;
    return u8aToHex(secret);
}
async function storeSecret(secretId, secret) {
    const id = await wfKeystore.upsertKey(secretId, hexToU8a(secret));
    if (!id)
        throw new WfRuntimeError('Key store did not store secret for the originator');
    return id;
}
