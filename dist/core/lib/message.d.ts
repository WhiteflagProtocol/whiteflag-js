/**
 * @module core/message
 * @summary Whiteflag JS core message module
 */
export { WfCoreMessage, WfCoreMessageData, isValidMessage, validateMessage, encryptMessage, decryptMessage };
import { WfVersion, WfMsgType, WfCoreMessageData, WfMsgHeader, WfMsgBody, WfCryptoMethod } from '@whiteflagprotocol/common';
import { ByteArray, BinaryBuffer, DataItem, DataId, Hex } from '@whiteflagprotocol/util';
import { WfAccount } from './account.ts';
export declare const WFMSG_PREFIX = "WF";
/**
 * A core Whiteflag message as defined by the Whiteflag specification
 * @wfversion v1-draft.7
 * @wfreference 4 Message Format
 * @remarks This class represents a core Whiteflag message as
 * defined by the Whiteflag specification. It has a message header and
 * a message body which contain the message fields as specified for the
 * message type. It performs the encoding/encryption and decoding/decryption
 * to and from binary messages. Since the processing of Whiteflag messges
 * in accordance with the protocol requires additional metadata, the extrended
 * `WfMessage` class of the `@whitelag/protol` package should normallly be
 * used instead of this class.
 */
declare class WfCoreMessage extends DataItem<WfCoreMessageData> {
    #private;
    /**
     * Constructs a Whiteflag message
     * @param data a plain JavaScript object with message header and body
     * @param binary a binary buffer with the encoded message, if
     * @param id a unique identifier for the data item; automatically generated if not specified
     * @param ddat a data acces stoken for access to the private data property
     */
    constructor(data: WfCoreMessageData, binary?: BinaryBuffer, id?: DataId, ddat?: symbol);
    /**
     * Creates a new Whiteflag message
     * @param msgType the Whiteflag message type
     * @param version the Whiteflag protocol version
     * @returns a new Whiteflag message of the specified type
     */
    static create(msgType: WfMsgType, version?: WfVersion): WfCoreMessage;
    /**
     * Creates new Whiteflag message from a plain message data object
     * @param message a plain JavaScript object with message header and body
     * @returns a new Whiteflag message
     */
    static fromObject(message: WfCoreMessageData): WfCoreMessage;
    /**
     * Creates new Whiteflag message from a binary buffer
     * @param message a binary buffer with the encoded message
     * @returns a new Whiteflag message
     */
    static fromBinary(message: BinaryBuffer): WfCoreMessage;
    /**
     * Extracts the unecrypted header from an encoded message
     * @param message the binary encoded message
     * @returns a plain Whiteflag message header object
     */
    static extractHeader(message: BinaryBuffer): WfMsgHeader;
    /**
     * Generates message header and sets known values
     * @param msgType the message type
     * @param version the Whiteflag protocol version
     * @returns a plain Whiteflag message header object
     */
    static generateHeader(msgType: WfMsgType, version?: WfVersion): WfMsgHeader;
    /**
     * Generates message body
     * @param msgType the message type, or pseudo type for a test message
     * @param version the Whiteflag protocol version
     * @param testMsg if test message; defaults to `false`
     * @returns a plain Whiteflag message body object
     */
    static generateBody(msgType: WfMsgType, version?: WfVersion, testMsg?: boolean): WfMsgBody;
    /**
     * Indicates if the message has been encoded
     */
    get encoded(): boolean;
    /**
     * Indicates if the message has been decoded
     */
    get decoded(): boolean;
    /**
     * Indicates if the message is still encrypted
     */
    get encrypted(): boolean;
    /**
     * The message encryption method
     */
    get encryption(): WfCryptoMethod;
    /**
     * The message type
     */
    get type(): WfMsgType;
    /**
     * The message version
     */
    get version(): WfVersion;
    /**
     * Indicates if the message is valid, i.e. if all fields contain valid values
     * @returns `true` if message is valid, else `false`
     */
    isValid(): boolean;
    /**
     * Returns message validation errors
     * @returns an array of validation errors
     */
    validate(): string[];
    /**
     * Encodes the message, making the contents final
     * @param account the blockchain account with which the message is sent, required to derive the encryption key if the message is encrypted
     * @param ikm the input key material to derive the encryption key, if the message is to be encrypted
     * @param iv the initialization vector, if required for the encryption method
     * @returns this Whiteflag message object with the encoded message
     */
    encode(account?: WfAccount, ikm?: ByteArray, iv?: ByteArray): Promise<this>;
    /**
     * Decodes a binary encoded message
     * @param account the blockchain account with which the message has been sent, required to derive the encryption key
     * @param ikm the input key material to derive the encryption key
     * @param iv the initialization vector, if required for the encryption method
     * @returns a new Whiteflag message object
     */
    decode(account?: WfAccount, ikm?: ByteArray, iv?: ByteArray): Promise<this>;
    /**
     * Returns the value of the specified message field
     * @param fieldName the name of the message field
     * @returns the value of the message field, or `null` if no such field
     */
    get(fieldName: string): string | null;
    /**
     * Sets the value of the specified message field, if the message has not been encoded
     * @param fieldName the name of the message field
     * @param value the value to set
     * @returns `true` if succesful, else `false`
     */
    set(fieldName: string, value: string): boolean;
    /**
     * Returns the message header
     * @returns a plain object with the message header
     */
    getHeader(): WfMsgHeader;
    /**
     * Sets the values of all header fields
     * @param header a Whiteflag message header
     * @returns `true` if succesful, else `false`
     */
    setHeader(header: WfMsgHeader): boolean;
    /**
     * Returns the message body
     * @returns a plain object with the message body
     */
    getBody(): WfMsgBody;
    /**
     * Sets the values of all body fields
     * @param body a Whiteflag message body
     * @returns `true` if succesful, else `false`
     */
    setBody(body: WfMsgBody): boolean;
    /**
     * Returns the value of the specified message header field
     * @param fieldName the name of the header field
     * @returns the value of the header field, or `null` if no such field
     */
    getHeaderField(fieldName: string): string | null;
    /**
     * Sets the value of the specified message header field, if the message has not been encoded
     * @param fieldName the name of the header field
     * @param value the value to set
     * @returns `true` if succesful, else `false`
     */
    setHeaderField(fieldName: string, value: string): boolean;
    /**
     * Returns the value of the specified message body field
     * @param fieldName the name of the body field
     * @returns the value of the body field, or `null` if no such field
     */
    getBodyField(fieldName: string): string | null;
    /**
     * Sets the value of the specified message body field, if the message has not been encoded
     * @param fieldName the name of the body field
     * @param value the value to set
     * @returns `true` if succesful, else `false`
     */
    setBodyField(fieldName: string, value: string): boolean;
    /**
     * Returns the Whiteflag message as a string
     * @returns a concatinated string of field values
     */
    toString(): string;
    /**
     * Returns the Whiteflag message encoded as a hexadecimal string
     * @returns a hexadecimal string with the encoded message
     */
    toHex(): Hex;
    /**
     * Returns the encoded Whiteflag message as a byte array
     * @returns a UInt8array with the encoded message
     */
    toU8a(): ByteArray;
}
/**
 * Checks if an object is a valid Whiteflag message
 * @param message the message object to validate
 * @returns `true` if message is valid, else `false`
 */
declare function isValidMessage(message: any): boolean;
/**
 * Checks a message object for validation errors
 * @param message the message object to validate
 * @returns an array of validation errors
 */
declare function validateMessage(message: WfCoreMessage | WfCoreMessageData): string[];
/**
 * Encrypts a binary encoded message
 * @param message a binary buffer with the binary encoded message
 * @param method the Whiteflag encryption method
 * @param ikm the input key material to derive the encryption key
 * @param address the binary encoded originator address
 * @param iv the initialization vector, if required for the encryption method
 * @param version the Whiteflag protocol version
 * @returns the encrypted message
 */
declare function encryptMessage(message: BinaryBuffer, method: WfCryptoMethod, ikm: ByteArray, address: ByteArray, iv?: ByteArray, version?: WfVersion): Promise<BinaryBuffer>;
/**
 * Decrypts an encrypted binary message
 * @param message a binary buffer with the encrypted message
 * @param method the Whiteflag encryption method
 * @param ikm the input key material to derive the encryption key
 * @param address the binary encoded originator address
 * @param iv the initialization vector, if required for the encryption method
 * @param version the Whiteflag protocol version
 * @returns the decrypted binary encoded message
 */
declare function decryptMessage(message: BinaryBuffer, method: WfCryptoMethod, ikm: ByteArray, address: ByteArray, iv?: ByteArray, version?: WfVersion): Promise<BinaryBuffer>;
