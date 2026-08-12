'use strict';
/**
 * @module core/participant
 * @summary Whiteflag JS core participant module
 */
export {
    WfParticipant,
    WfParticipantData
};

/* Dependencies */
import { Address, WfKeyType, WfRuntimeError } from '@whiteflagprotocol/common';
import { KeyStoreAccess, KeyId, getWfKeyId  } from '@whiteflagprotocol/crypto';
import { Base64, DataItem, DataId, Hex, Json, SerializableObject, u8aToHex, b64ToStr, hexToU8a, jsonToObj } from '@whiteflagprotocol/util';

/* Related singleton classes */
const wfKeystore = KeyStoreAccess.getInstance();

/* MODULE DECLARATIONS */
/**
 * Whiteflag participant data structure as used by the `WfParticipant` class
 */
interface WfParticipantData extends SerializableObject {
    /** The name of the participant */
    name: string;
    /** The blockchain accounts addresses of
     *  the participant */
    accounts: Address[];
    /** The identifier of the pre-sahered encryption
     *  key of the participant */
    pskId?: KeyId;
    /** The identifier of the pre-shared secret for
     *  authentication of the participant */
    pssId?: KeyId;
}
/**
 * An organisation or person sending Whiteflag messages
 * @wfversion v1-draft.7
 * @wfreference 2.4.1.2 Originator and Account
 * @remarks This class represents a Whiteflag participant, e.g. a person or
 * organisation, that sends Whiteflag messages on a blockchain. An participant
 * may use multiple blockchain accounts.
 */
class WfParticipant extends DataItem<WfParticipantData> {
    /* CLASS PROPERTIES */
    /** The data stored in this data item */
    readonly #data: WfParticipantData;

    /* CONSTRUCTOR */
    /**
     * Constructs a participant
     * @param data the serialized participant data
     * @param id a unique identifier for the participant; automatically generated if not specified
     * @remarks This class should not be directly instantiated;
     * a static factory method should be used.
     */
    constructor(data: WfParticipantData, id?: DataId) {
        const ddat = Symbol('WfParticipant');
        super(data, id, ddat);
        this.#data = super.getDataReference(ddat) as WfParticipantData;
    }

    /* PUBLIC PROPERTY GETTERS */
    /**
     * The name of the participant
     */
    get name(): string {
        return this.#data.name;
    }
    /**
     * The accounts associated with the participant
     */
    get accounts(): Address[] {
        return this.listAccounts();
    }

    /* STATIC FACTORY METHODS */
    /**
     * Creates a new participant
     * @param name a human readible name for the participant
     * @returns the named participant
     */
    public static create(name: string): WfParticipant {
        return new this({
            name: name,
            accounts: []
        });
    }
    /**
     * Deserializes the participant data
     * @param data the base64 encoded JSON serialized participant data
     * @returns the participant
     */
    public static override deserialize(data: Base64, id: DataId): WfParticipant {
        return this.fromJson(b64ToStr(data), id);
    }
    /**
     * Creates a participant from a JSON serialized object
     * @param data the JSON serialized object
     * @param id the unique identifier of the participant
     * @returns a new data item
     */
    public static override fromJson(data: Json, id?: DataId): WfParticipant {
        return this.fromObject(jsonToObj(data) as WfParticipantData, id);
    }
    /**
     * Creates a participant from a plain JavaScript object
     * @param data a plain JavaScript object with the participant data
     * @param id the unique identifier of the participant
     * @returns a new blockchain account
     */
    public static override fromObject(data: WfParticipantData, id?: DataId): WfParticipant {
        return new this(data, id);
    }

    /* PUBLIC CLASS METHODS */
    /**
     * Provides the name of the participant
     * @param name a human readible name for the participant
     * @returns the human readible name of the participant
     */
    public setName(name: string): string {
        return this.#data.name = name;
    }
    /**
     * Provides the name of the participant
     * @returns the human readible name of the participant
     */
    public getName(): string {
        return this.#data.name;
    }
    /**
     * Adds an account to the participant, if not yet associated
     * @param address the address of the account associated with the participant
     * @returns the number of accounts
     */
    public addAccount(address: Address): number {
        if (this.ownsAccount(address)) {
            return +this.#data.accounts.length;
        }
        return +this.#data.accounts.push(address);
    }
    /**
     * Lists the addresses of the accounts of the participant
     * @returns an array of account addresses
     */
    public listAccounts(): Address[] {
        return Array.from(this.#data.accounts);
    }
    /**
     * Checks if the participant is associated with the specified account
     * @param address the address of the account
     * @returns `true` if the participant is associated with the account, else `false`
     */
    public ownsAccount(address: Address): boolean {
        return this.#data.accounts.includes(address);
    }
    /**
     * Stores a pre-shared encryption key for this participant
     * @param psk a pre-shared key
     * @returns `true` if succesfully stored
     */
    public async storePSK(psk: Hex): Promise<boolean> {
        const secretId = await getWfKeyId(WfKeyType.ENCRYPT_PSK, this.id);
        this.#data.pskId = await storeSecret(secretId, psk);
        return !!this.#data.pskId;
    }
    /**
     * Gets the pre-shared encryption key for this participant
     * @returns the pre-shared encryption key, or `null` if not available
     */
    public async getPSK(): Promise<Hex | null> {
        if (!this.#data.pskId) return null;
        return await getSecret(this.#data.pskId);
    }
    /**
     * Removes a pre-shared encryption key for this participant
     * @returns `true` if succesfully deleted
     */
    public async removePSK(): Promise<boolean> {
        if (this.#data.pskId) return wfKeystore.removeKey(this.#data.pskId);
        return false;
    }
    /**
     * Stores a pre-shared authentication secret key for this participant
     * @param pss `true` if succesfully stored
     * @returns 
     */
    public async storePSS(pss: Hex): Promise<boolean> {
        const secretId = await getWfKeyId(WfKeyType.AUTH_PSS, this.id);
        this.#data.pssId = await storeSecret(secretId, pss);
        return !!this.#data.pssId;
    }
    /**
     * Gets the pre-shared authentication secret for this participant
     * @returns the pre-shared authentication secret, or `null` if not available
     */
    public async getPSS(): Promise<Hex | null> {
        if (!this.#data.pssId) return null;
        return await getSecret(this.#data.pssId);
    }
    /**
     * Removes a pre-shared authentication secret key for this participant
     * @returns `true` if succesfully deleted
     */
    public async removePSS(): Promise<boolean> {
        if (this.#data.pssId) return wfKeystore.removeKey(this.#data.pssId);
        return false;
    }
}

/* PRIVATE FUNCTIONS */
/**
 * Retrieves the secret from the key store
 * @private
 * @param secretId the secret identifier
 * @returns the hexadecimal encoded secret
 */
async function getSecret(secretId: KeyId): Promise<Hex | null> {
    const secret = await wfKeystore.getKey(secretId);
    if (!secret) return null;
    return u8aToHex(secret);
}
/**
 * Stores a secret in the key store
 * @private
 * @param secretId the secret identifier
 * @param secret the hexadecimal encoded secret
 * @returns `true` if secret is successfully stored, else `false`
 */
async function storeSecret(secretId: KeyId, secret: Hex): Promise<KeyId> {
    const id = await wfKeystore.upsertKey(secretId, hexToU8a(secret));
    if (!id) throw new WfRuntimeError('Key store did not store secret for the participant');
    return id;
}
