'use strict';
export { WfState };
import { WfMsgField, WfRuntimeError, handleError, noString } from '@whiteflagprotocol/common';
import { KeyStoreCtrl, generateDEK, encryptData, decryptData, hkdf } from '@whiteflagprotocol/crypto';
import { DataCollection, ready, objHas, getPosixEpoch, hexToU8a, objToU8a, strToU8a, u8aToObj } from '@whiteflagprotocol/util';
import { WfBlockchainState } from "./blockchain.js";
import { WfEvent, WfEventEmitter } from "./events.js";
const TIMEOUT = 10000;
const KEY_LENGTH = 32;
const MEK_INFO = strToU8a('MEK-WfState');
const MEK_SALT = hexToU8a('33a4cff8ca686550b82765ffaf69003b6be657aed9d97982790e9c334cc6cfbe');
const DEK_SALT = hexToU8a('927ef470db1b182131ec04c30f7fe4d954215bb0a42e0a2015821a76d7030741');
const wfKeystore = KeyStoreCtrl.getInstance();
const wfEvent = WfEventEmitter.getInstance();
let _masterKey;
let _chache;
let _blockchains = DataCollection.create();
let _participants = DataCollection.create();
let _accounts = DataCollection.create();
let _queue = DataCollection.create();
class WfState {
    static #sit = Symbol('WfState');
    static #instance;
    #ownAccounts = [];
    constructor(sit) {
        if (sit !== WfState.#sit) {
            throw new WfRuntimeError('Cannot directly instantiate Whiteflag state');
        }
        Object.freeze(this);
    }
    static async init(masterKey, data) {
        if (this.#instance) {
            throw new WfRuntimeError('Whiteflag state has already been initialized');
        }
        try {
            await setMasterKey(masterKey);
        }
        catch (err) {
            return handleError(err, 'Cannot set Whiteflag state master encryption key');
        }
        try {
            if (data)
                await importData(data);
        }
        catch (err) {
            return handleError(err, 'Error importing Whiteflag state data');
        }
        wfKeystore.seal();
        this.#instance = new WfState(this.#sit);
        wfEvent.emit(WfEvent.STATE_INITIALIZED, this.#instance);
        return this.#instance;
    }
    static getInstance() {
        if (!this.#instance) {
            throw new WfRuntimeError('Whiteflag state has not been been initialized');
        }
        return this.#instance;
    }
    static async readyInstance() {
        await ready(this.#instance, 'Timeout waiting for Whiteflag state to initialize', TIMEOUT);
        return this.#instance;
    }
    static isInitialized() {
        return !!this.#instance;
    }
    async export(encrypt = true) {
        const batch = [
            exportCollection(_blockchains, encrypt, 'WfBlockchainState'),
            exportCollection(_participants, encrypt, 'WfParticipantState'),
            exportCollection(_accounts, encrypt, 'WfAccountState'),
            exportCollection(_queue, encrypt, 'WfMessageQueue'),
            wfKeystore.export()
        ];
        let data = [];
        try {
            data = await Promise.all(batch);
        }
        catch (err) {
            return handleError(err, 'Cannot export Whiteflag state');
        }
        return {
            _timestamp: getPosixEpoch(),
            blockchains: data[0],
            participants: data[1],
            accounts: data[2],
            queue: data[3],
            secrets: data[4]
        };
    }
    hasBlockchain(blockchain) {
        return _blockchains.exists(blockchain);
    }
    getBlockchains() {
        let blockchains = [];
        for (const blockchain of _blockchains.items()) {
            blockchains.push(blockchain.name);
        }
        return blockchains;
    }
    getBlockchain(blockchain) {
        return _blockchains.retrieve(blockchain);
    }
    upsertBlockchain(status) {
        return _blockchains.upsert(status);
    }
    createBlockchain(blockchain) {
        if (_blockchains.exists(blockchain))
            return null;
        return _blockchains.upsert(WfBlockchainState.create(blockchain));
    }
    hasAccount(address) {
        return _accounts.exists(address);
    }
    getAccount(address) {
        return _accounts.retrieve(address);
    }
    getOwnAccounts() {
        if (this.#ownAccounts.length > 0)
            return this.#ownAccounts;
        for (const account of _accounts.items()) {
            if (account.self)
                this.#ownAccounts.push(account.address);
        }
        return this.#ownAccounts;
    }
    upsertAccount(account) {
        if (account.self)
            this.#ownAccounts = [];
        return _accounts.upsert(account);
    }
    getParticipant(address) {
        for (const participant of _participants.items()) {
            if (participant.ownsAccount(address))
                return participant;
        }
        return null;
    }
    getParticipantById(id) {
        return _participants.retrieve(id);
    }
    upsertParticipant(participant) {
        return _participants.upsert(participant);
    }
    putOnQueue(message) {
        return _queue.upsert(message);
    }
    removeFromQueue(message) {
        return this.removeFromQueueById(message.id);
    }
    removeFromQueueById(txHash) {
        return _queue.remove(txHash);
    }
    getQueuedById(txHash) {
        return _queue.retrieve(txHash);
    }
    getQueuedByRef(reference, type) {
        const messages = [];
        for (const message of _queue.items()) {
            if (type && message.type !== type)
                continue;
            if (message.getHeaderField(WfMsgField.REFMSG) === reference) {
                messages.push(message);
            }
        }
        return messages;
    }
    getQueuedByType(type) {
        const messages = [];
        for (const message of _queue.items()) {
            if (message.getHeaderField(WfMsgField.MSGCODE) === type) {
                messages.push(message);
            }
        }
        return messages;
    }
}
async function setMasterKey(masterKey) {
    const rawKey = hexToU8a(masterKey);
    _masterKey = await generateMEK(rawKey);
    const success = await wfKeystore.setMasterKey(rawKey);
    if (!success)
        throw new Error('Could not set keystore master key');
    return true;
}
async function generateMEK(mek) {
    return hkdf(mek, MEK_SALT, MEK_INFO, KEY_LENGTH);
}
async function importData(data) {
    if (data.blockchains) {
        _blockchains = await importCollection(data.blockchains);
    }
    if (data.participants) {
        _participants = await importCollection(data.participants);
    }
    if (data.accounts) {
        _accounts = await importCollection(data.accounts);
    }
    if (data.queue) {
        _queue = await importCollection(data.queue);
    }
    if (data.secrets) {
        const success = await wfKeystore.import(data.secrets);
        if (!success)
            throw new Error('Could not import keystore data');
    }
    return true;
}
async function importCollection(data) {
    let collection;
    if (objHas(data, 'encrypted')) {
        collection = await decryptCollection(data);
    }
    else {
        collection = data;
    }
    return DataCollection.fromObject(collection);
}
async function exportCollection(collection, encrypt, info) {
    const data = collection.toObject();
    if (!encrypt)
        return data;
    return encryptCollection(data, info);
}
async function encryptCollection(collection, info) {
    const dek = await generateDEK(_masterKey, strToU8a(info), DEK_SALT);
    const data = objToU8a(collection);
    return encryptData(dek, data, info);
}
async function decryptCollection(esdo) {
    const info = esdo?.info || noString('Encrypted data collection has no info property');
    const dek = await generateDEK(_masterKey, strToU8a(info), DEK_SALT);
    const collection = await decryptData(dek, esdo);
    return u8aToObj(collection);
}
function clearCache(blockchain) {
    return;
}
