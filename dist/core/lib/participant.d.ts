/**
 * @module core/participant
 * @summary Whiteflag JS core participant module
 */
export { WfParticipant, WfParticipantData };
import { Address } from '@whiteflagprotocol/common';
import { KeyId } from '@whiteflagprotocol/crypto';
import { Base64, DataItem, DataId, Hex, Json, SerializableObject } from '@whiteflagprotocol/util';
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
declare class WfParticipant extends DataItem<WfParticipantData> {
    #private;
    /**
     * Constructs a participant
     * @param data the serialized participant data
     * @param id a unique identifier for the participant; automatically generated if not specified
     * @remarks This class should not be directly instantiated;
     * a static factory method should be used.
     */
    constructor(data: WfParticipantData, id?: DataId);
    /**
     * The name of the participant
     */
    get name(): string;
    /**
     * The accounts associated with the participant
     */
    get accounts(): Address[];
    /**
     * Creates a new participant
     * @param name a human readible name for the participant
     * @returns the named participant
     */
    static create(name: string): WfParticipant;
    /**
     * Deserializes the participant data
     * @param data the base64 encoded JSON serialized participant data
     * @returns the participant
     */
    static deserialize(data: Base64, id: DataId): WfParticipant;
    /**
     * Creates a participant from a JSON serialized object
     * @param data the JSON serialized object
     * @param id the unique identifier of the participant
     * @returns a new data item
     */
    static fromJson(data: Json, id?: DataId): WfParticipant;
    /**
     * Creates a participant from a plain JavaScript object
     * @param data a plain JavaScript object with the participant data
     * @param id the unique identifier of the participant
     * @returns a new blockchain account
     */
    static fromObject(data: WfParticipantData, id?: DataId): WfParticipant;
    /**
     * Provides the name of the participant
     * @param name a human readible name for the participant
     * @returns the human readible name of the participant
     */
    setName(name: string): string;
    /**
     * Provides the name of the participant
     * @returns the human readible name of the participant
     */
    getName(): string;
    /**
     * Adds an account to the participant, if not yet associated
     * @param address the address of the account associated with the participant
     * @returns the number of accounts
     */
    addAccount(address: Address): number;
    /**
     * Lists the addresses of the accounts of the participant
     * @returns an array of account addresses
     */
    listAccounts(): Address[];
    /**
     * Checks if the participant is associated with the specified account
     * @param address the address of the account
     * @returns `true` if the participant is associated with the account, else `false`
     */
    ownsAccount(address: Address): boolean;
    /**
     * Stores a pre-shared encryption key for this participant
     * @param psk a pre-shared key
     * @returns `true` if succesfully stored
     */
    storePSK(psk: Hex): Promise<boolean>;
    /**
     * Gets the pre-shared encryption key for this participant
     * @returns the pre-shared encryption key, or `null` if not available
     */
    getPSK(): Promise<Hex | null>;
    /**
     * Removes a pre-shared encryption key for this participant
     * @returns `true` if succesfully deleted
     */
    removePSK(): Promise<boolean>;
    /**
     * Stores a pre-shared authentication secret key for this participant
     * @param pss `true` if succesfully stored
     * @returns
     */
    storePSS(pss: Hex): Promise<boolean>;
    /**
     * Gets the pre-shared authentication secret for this participant
     * @returns the pre-shared authentication secret, or `null` if not available
     */
    getPSS(): Promise<Hex | null>;
    /**
     * Removes a pre-shared authentication secret key for this participant
     * @returns `true` if succesfully deleted
     */
    removePSS(): Promise<boolean>;
}
