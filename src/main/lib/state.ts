'use strict';
/**
 * @module main/state
 * @summary Whiteflag JS main state module
 */
export {
    WfState,
    WfStateData
};

/* Dependencies */
import { Address, TransactionHash, WfMsgType, WfMsgField, WfRuntimeError, handleError, noString } from '@whiteflagprotocol/common';
import { WfAccount, WfParticipant } from '@whiteflagprotocol/core';
import { EncryptedData, KeyStoreCtrl, generateDEK, encryptData, decryptData, hkdf } from '@whiteflagprotocol/crypto';
import { ByteArray, CollectionData, DataCollection, DataId, posixtime, Hex, SerializableObject, ready, objHas, getPosixEpoch, hexToU8a, objToU8a, strToU8a, u8aToObj } from '@whiteflagprotocol/util';

/* Package modules */
import { WfBlockchainState } from './blockchain.ts';
import { WfEvent, WfEventEmitter } from './events.ts';
import { WfMessage } from './message.ts';

/* Constants */
const TIMEOUT = 10000;
const KEY_LENGTH = 32;
const MEK_INFO = strToU8a('MEK-WfState');
const MEK_SALT = hexToU8a('33a4cff8ca686550b82765ffaf69003b6be657aed9d97982790e9c334cc6cfbe');
const DEK_SALT = hexToU8a('927ef470db1b182131ec04c30f7fe4d954215bb0a42e0a2015821a76d7030741');

/* Related singleton classes */
const wfKeystore = KeyStoreCtrl.getInstance();
const wfEvent: WfEventEmitter = WfEventEmitter.getInstance();

/* PRIVATE MODULE DATA */
/** The master encryption key */
let _masterKey: ByteArray;
/** The state chache */
let _chache: WfStateChache;
/** Blockchain state */
let _blockchains = DataCollection.create() as DataCollection<WfBlockchainState>;
/** Known participants */
let _participants = DataCollection.create() as DataCollection<WfParticipant>;
/** Known blockchain accounts */
let _accounts = DataCollection.create() as DataCollection<WfAccount>;
/** Queue of unprocessed messages */
let _queue = DataCollection.create() as DataCollection<WfMessage>;

/* MODULE DECLARATIONS */
/** The Whiteflag state chache data structure */
type WfStateChache = { [blockchain: string]: {
    allAccounts: Address[];
    ownAccounts: Address[];
}; };

/**
 * Whiteflag state data object as exported by the `WfState` class
 * @remarks The Whiteflag state returns this object when its data is
 * exported. The state data may be a plain data object or an encrypted
 * data object (the keystore data is always encrypted).
 */
interface WfStateData extends SerializableObject {
    /** The POSIX epoch timestamp */
    _timestamp: posixtime;
    /** Plain or encrypted data object with the blockchain state */
    blockchains: CollectionData | EncryptedData;
    /** Plain or encrypted data object with the known participants */
    participants: CollectionData | EncryptedData;
    /** Plain or encrypted data object with the known blockchain accounts */
    accounts: CollectionData | EncryptedData;
    /** Plain or encrypted data object with the queue of unprocessed messages */
    queue: CollectionData | EncryptedData;
    /** Encrypted keystore data object */
    secrets: EncryptedData;
}
/**
 * The Whiteflag state
 * @remarks This singleton class defines an object that holds the current
 * Whiteflag state. It holds account data, keeps track of other participants
 * and processes incoming messages.
 */
class WfState {
    /* CLASS PROPERTIES */
    /** Singleton instantiation token */
    static readonly #sit: Symbol = Symbol('WfState');
    /** Property to keep a single instance of the class */
    static #instance: WfState;  // NOSONAR typescript:S1444
    /** Cache with addresses of own accounts */
    #ownAccounts: Address[] = [];

    /* CONSTRUCTOR AND STATIC FACTORY METHODS */
    /**
     * Constructs the Whiteflag state
     * @param sit the singleton instantiation token
     */
    private constructor(sit: Symbol) {
        if (sit !== WfState.#sit) {
            throw new WfRuntimeError('Cannot directly instantiate Whiteflag state');
        }
        Object.freeze(this);
    }
    /**
     * Initializes the Whiteflag state
     * @param masterKey the raw master encryption key
     * @param data the Whiteflag state data object
     * @returns the Whiteflag state singular instance
     */
    public static async init(masterKey: Hex, data?: WfStateData): Promise<WfState> {
        /* Cannot initialize again */
        if (this.#instance) {
            throw new WfRuntimeError('Whiteflag state has already been initialized');
        }
        /* Set master key */
        try {
            await setMasterKey(masterKey);
        } catch(err) {
            return handleError(err, 'Cannot set Whiteflag state master encryption key');
        }
        /* Import state data */
        try {
            if (data) await importData(data);
        } catch(err) {
            return handleError(err, 'Error importing Whiteflag state data');
        }
        /* Seal keystore control and create state */
        wfKeystore.seal();
        this.#instance = new WfState(this.#sit);
        wfEvent.emit(WfEvent.STATE_INITIALIZED, this.#instance);
        return this.#instance;
    }
    /**
     * Gets the Whiteflag state
     * @returns the Whiteflag state singular instance
     * @throws if the Whiteflag state has not been initialized
     */
    public static getInstance(): WfState {
        if (!this.#instance) {
            throw new WfRuntimeError('Whiteflag state has not been been initialized');
        }
        return this.#instance;
    }
    /**
     * Waits for the initialized Whiteflag state
     * @returns the Whiteflag state singular instance
     * @remarks This is a safer method to get the Whiteflag state
     * instance, because it waits for the Whiteflag state to have been
     * initialized.
     */
    public static async readyInstance(): Promise<WfState> {
        await ready(this.#instance, 'Timeout waiting for Whiteflag state to initialize', TIMEOUT);
        return this.#instance;
    }

    /* STATIC METHODS */
    /**
     * Indicates if the Whiteflag state has been initialzed
     */
    public static isInitialized(): boolean {
        return !!this.#instance;
    }

    /* PUBLIC CLASS METHODS */
    /**
     * Exports the Whiteflag state
     * @param encrypt indicates if the export must be encrypted
     * @returns the Whiteflag state data object
     */
    public async export(encrypt: boolean = true): Promise<WfStateData> {
        /* Gather state data collections */
        const batch = [
            exportCollection(_blockchains, encrypt, 'WfBlockchainState'),   // [0]
            exportCollection(_participants, encrypt, 'WfParticipantState'),   // [1]
            exportCollection(_accounts, encrypt, 'WfAccountState'),         // [2]
            exportCollection(_queue, encrypt, 'WfMessageQueue'),            // [3]
            wfKeystore.export()                                             // [4]
        ]
        /* Export all data collections */
        let data: any[] = [];
        try {
            data = await Promise.all(batch);
        } catch(err) {
            return handleError(err, 'Cannot export Whiteflag state');
        }
        /* Return the full exportable state */
        return {
            _timestamp: getPosixEpoch(),
            blockchains: data[0],
            participants: data[1], 
            accounts: data[2],
            queue: data[3],
            secrets: data[4]
        }
    }
    /**
     * Checks for the blockchain state in the Whiteflag state
     * @param blockchain the name of the blockchain
     * @returns `true` if the blockchain exists in the state, else `false`
     */
    public hasBlockchain(blockchain: string): boolean {
        return _blockchains.exists(blockchain);
    }
    /**
     * Gets blockchain names from state
     * @returns an array with the names of the blockchains in the state
     */
    public getBlockchains(): string[] {
        let blockchains: string[] = [];
        for (const blockchain of _blockchains.items()) {
            blockchains.push(blockchain.name);
        } 
        return blockchains;
    }
    /**
     * Get a blockchain state from the Whiteflag state
     * @param blockchain the name of the blockchain
     * @returns the blockchain state, or `null` if not found
     */
    public getBlockchain(blockchain: string): WfBlockchainState | null {
        return _blockchains.retrieve(blockchain);
    }
    /**
     * Upserts a blockchain state in the Whiteflag state
     * @param status the blockchain status
     * @returns the blockchain state data item identifier, i.e. the blockchain name
     */
    public upsertBlockchain(status: WfBlockchainState): string {
        return _blockchains.upsert(status);
    }
    /**
     * Creates a new empty blockchain state, if not yet existing
     * @param blockchain the name of the new blockchain
     * @returns the blockchain state data item identifier, or null if none created
     */
    public createBlockchain(blockchain: string): string | null {
        if (_blockchains.exists(blockchain)) return null;
        return _blockchains.upsert(
            WfBlockchainState.create(blockchain)
        );
    }
    /**
     * Checks for the account in the Whiteflag state
     * @param address the address of the account
     * @returns `true` if the account exists in the state, else `false`
     */
    public hasAccount(address: Address): boolean {
        return _accounts.exists(address);
    }
    /**
     * Gets a blockchain account from the Whiteflag state
     * @param address the address of the account
     * @returns the account, or `null` if not found
     */
    public getAccount(address: Address): WfAccount | null {
        return _accounts.retrieve(address);
    }
    /**
     * Gets own blockchain accounts addresses from the Whiteflag state
     * @returns an array with the addresses of own accounts, or an empty array
     */
    public getOwnAccounts(): Address[] {
        /* Return cache if not empty */
        if (this.#ownAccounts.length > 0) return this.#ownAccounts;

        /* Get addresses of own accounts if cache is empty */
        for (const account of _accounts.items()) {
            if (account.self) this.#ownAccounts.push(account.address);
        } 
        return this.#ownAccounts;
    }
    /**
     * Upserts a blockchain account in the Whiteflag state
     * @param account a Whiteflag blockchain account
     * @returns the account data item identifier, i.e. the blockchain address
     */
    public upsertAccount(account: WfAccount): DataId | Address {
        if (account.self) this.#ownAccounts = [];   // Empty cache
        return _accounts.upsert(account);
    }
    /**
     * Gets a participant in the Whiteflag state by one of its blockchain addresses
     * @param address a blockchain address used by the participant
     * @returns the participant, or `null` if not found
     */
    public getParticipant(address: Address): WfParticipant | null {
        for (const participant of _participants.items()) {
            if (participant.ownsAccount(address)) return participant;
        }
        return null;
    }
    /**
     * Gets a participant from the Whiteflag state by its identifier
     * @param id the identifier of the participant
     * @returns the participant, or `null` if not found
     */
    public getParticipantById(id: DataId): WfParticipant | null {
        return _participants.retrieve(id);
    }
    /**
     * Upserts a participant in the Whiteflag state
     * @param participant a Whiteflag participant
     * @returns the participant data item identifier
     */
    public upsertParticipant(participant: WfParticipant): DataId {
        return _participants.upsert(participant);
    }
    /**
     * Puts a message on the message queue
     * @param message the message to be put on the queue
     * @returns the message data item identifier, i.e. the transaction hash
     */
    public putOnQueue(message: WfMessage): TransactionHash {
        return _queue.upsert(message);
    }
    /**
     * Removes a message from the message queue
     * @param message the message to be removed from the queue
     * @returns `true` if succeeded, else `false`
     */
    public removeFromQueue(message: WfMessage): boolean {
        return this.removeFromQueueById(message.id);
    }
    /**
     * Removes a message from the message queue
     * @param txHash the message transaction hash as the dataitem identifier
     * @returns `true` if succeeded, else `false`
     */
    public removeFromQueueById(txHash: TransactionHash): boolean {
        return _queue.remove(txHash);
    }
    /**
     * Gets a queued message by its transaction hash
     * @param txHash the message transaction hash as the dataitem identifier
     * @returns the queued Whiteflag message
     */
    public getQueuedById(txHash: TransactionHash): WfMessage | null {
        return _queue.retrieve(txHash);
    }
    /**
     * Gets queued messages that reference the same message, and optionally by its type
     * @param reference the transaction hash of the referenced message
     * @param type the optional message type
     * @returns an array of queued Whiteflag messages referencing the same message
     * @todo Evaluate message chains
     */
    public getQueuedByRef(reference: TransactionHash, type?: WfMsgType): WfMessage[] {
        const messages: WfMessage[] = [];
        for (const message of _queue.items()) {
            if (type && message.type !== type) continue;
            if (message.getHeaderField(WfMsgField.REFMSG) === reference) {
                messages.push(message);
            } 
        }
        return messages;
    }
    /** 
     * Gets queued messages by message type
     * @param type the message type
     * @returns an array of queued Whiteflag messages of the specified type
     */
    public getQueuedByType(type: WfMsgType): WfMessage[] {
        const messages: WfMessage[] = [];
        for (const message of _queue.items()) {
            if (message.getHeaderField(WfMsgField.MSGCODE) === type) {
                messages.push(message);
            } 
        }
        return messages;
    }
}

/* PRIVATE FUNCTIONS */
/**
 * Sets master keys
 * @private
 * @param masterKey the raw master encryption key
 * @returns true if successful
 */
async function setMasterKey(masterKey: Hex): Promise<boolean> {
    /* Set state master key */
    const rawKey = hexToU8a(masterKey);
    _masterKey = await generateMEK(rawKey);

    /* Set keystore master key*/
    const success = await wfKeystore.setMasterKey(rawKey)
    if (!success) throw new Error('Could not set keystore master key');

    /* Done */
    return true;
}
/**
 * Generates the master encryption key from basic key material
 * @private
 * @param mek the raw master encryption key input material
 * @returns the master encryption key object
 */
async function generateMEK(mek: ByteArray): Promise<ByteArray> {
    return hkdf(mek, MEK_SALT, MEK_INFO, KEY_LENGTH);
}
/**
 * Imports state data
 * @private
 * @param data the Whiteflag state data object
 * @returns true if successful
 */
async function importData(data: WfStateData): Promise<boolean> {
    /* Import collections */
    if (data.blockchains) {
        _blockchains = await importCollection(data.blockchains) as DataCollection<WfBlockchainState>;
    }
    if (data.participants) {
        _participants = await importCollection(data.participants) as DataCollection<WfParticipant>;
    }
    if (data.accounts) {
        _accounts = await importCollection(data.accounts) as DataCollection<WfAccount>;
    }
    if (data.queue) {
        _queue = await importCollection(data.queue) as DataCollection<WfMessage>;
    }
    /* Import keystore */
    if (data.secrets) {
        const success = await wfKeystore.import(data.secrets);
        if (!success) throw new Error('Could not import keystore data')
    }
    /* Done */
    return true;
}
/**
 * Creates a collection for import into the Whiteflag state
 * @private
 * @param data an object with the plain or encrypted collection data
 * @returns the imported collection
 */
async function importCollection(data: CollectionData | EncryptedData): Promise<DataCollection<any>> {
    /* Determine if data is encrypted */
    let collection: CollectionData;
    if (objHas(data, 'encrypted')) {
        collection = await decryptCollection(data as EncryptedData);
    } else {
        collection = data as CollectionData;
    }
    /* Create data collection fom data */
    return DataCollection.fromObject(collection);
}
/**
 * Prepares a collection for export of the Whiteflag state
 * @private
 * @param collection the collection to be exported
 * @param encrypt indicates if the export must be encrypted
 * @param info information identifying the collection
 * @returns an object with the plain or encrypted collection data
 */
async function exportCollection(collection: DataCollection<any>, encrypt: boolean, info: string): Promise<CollectionData | EncryptedData> {
    const data = collection.toObject();
    if (!encrypt) return data;
    return encryptCollection(data, info);
}
/**
 * Encrypts a data collection
 * @private
 * @param collection the data collection to be encrypted
 * @param info information that identifies the data encryption key
 * @returns a data object with the encrypted collection and initialization vector
 */
async function encryptCollection(collection: CollectionData, info: string): Promise<EncryptedData> {
    /* Get data encryption key */
    const dek = await generateDEK(_masterKey, strToU8a(info), DEK_SALT);

    /* Encode data and encrypt */
    const data = objToU8a(collection);
    return encryptData(dek, data, info);
}
/**
 * Decrypts a data collection
 * @private
 * @param data a data object with the encrypted data and initialization vector
 * @returns the decrypted data collection encrypted
 */
async function decryptCollection(esdo: EncryptedData): Promise<CollectionData> {
    /* Get data encryption key */
    const info = esdo?.info || noString('Encrypted data collection has no info property');
    const dek = await generateDEK(_masterKey, strToU8a(info), DEK_SALT);

    /* Decrypt and decode collection data */
    const collection = await decryptData(dek, esdo);
    return u8aToObj(collection) as CollectionData;
}
/**
 * Clears the state cache
 * @param blockchain the blockchain for which to clear the cache, or all blockchains if none specified
 */
function clearCache(blockchain?: string): void {

    return;
}
