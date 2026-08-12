'use strict';
/**
 * @module common/message
 * @summary Whiteflag JS common message definitions module
 */
export {
    WfMsgType,
    WfMessageData,
    WfCoreMessageData,
    WfMetaHeader,
    WfMsgHeader,
    WfMsgBody,
    WfMetaField,
    WfMsgField
};

/* Dependecies */
import { SerializableObject, serializable, Hex, Iso8601 } from '@whiteflagprotocol/util';

/* Module imports */
import { Address, TransactionHash } from './blockchain';

/* MODULE DECLARATIONS */
/**
 * Whiteflag message types, defining the types of Whiteflag message
 * as specified by the Whiteflag standard
 * @wfversion v1-draft.7
 * @wfreference 2.4.2.1 Functional Messages, 2.4.2.2 Management Messages
 */
enum WfMsgType {
    /** unknown message type, e.g. when encrypted  */
    unknown = '',
    /** Authentication message */
    A = 'A',
    /** Cryptographic support message */
    K = 'K',
    /** Test message */
    T = 'T',
    /** Protection sign */
    P = 'P',
    /** Protection sign */
    D = 'D',
    /** Status signal */
    S = 'S',
    /** Emergency signal */
    E = 'E',
    /** Infrstructure sign */
    I = 'I',
    /** Mission signal */
    M = 'M',
    /** Request signal */
    Q = 'Q',
    /** Reference message */
    R = 'R',
    /** Free text message */
    F = 'F'
}
/**
 * Whiteflag core message data structure as used by the `WfCoreMessage` class
 */
interface WfCoreMessageData extends SerializableObject {
    /** The header of the Whiteflag message */
    MessageHeader: WfMsgHeader;
    /** The body of the Whiteflag message */
    MessageBody: WfMsgBody;
}
/**
 * Whiteflag message data structure as used by the `WfMessage` class
 */
interface WfMessageData extends WfCoreMessageData {
    /** The metaheader of the Whiteflag message */
    MetaHeader: WfMetaHeader;
}
/**
 * Whiteflag message field names used by all message types
 * as specified by the Whiteflag standard
 * @wfversion v1-draft.7
 * @wfreference 4.2 Message Header, 4.3 Message Body
 * @remarks This defines all messages fields, for both the message header
 * and the message body.
 */
enum WfMsgField {
    /** Identifies the data as a Whiteflag message */
    PREFIX = 'Prefix',
    /** Indicates which version of the specification is used
     *  to generate the message */
    VERSION = 'Version',
    /** Indicates if and which encryption is used */
    ENCRYPTION = 'EncryptionIndicator',
    /** Indicates whether the message was sent under force or threat */
    DURESS = 'DuressIndicator',
    /** Indicates the type of message */
    MSGCODE = 'MessageCode',
    /** Indicates if and how this message relates to an earlier message */
    REFCODE = 'ReferenceIndicator',
    /** Blockchain dependent reference to a related earlier message,
     *  usually the transaction hash */
    REFMSG = 'ReferencedMessage',
    /** Indicates the authentication method */
    VERIFICATIONMTD = 'VerificationMethod',
    /** Contains either UTF-8 text data or hexadecimal encoded binary data
     *  required for authentication */
    VERIFICATIONDATA = 'VerificationData',
    /** Indicates the type of cryptographic data in this message */
    CRYPTDATATYPE = 'CryptoDataType',
    /** Contains the binary encoded hexadecimal cryptographic data */
    CRYPTDATA = 'CryptoData',
    /** Indicates the message type that is tested */
    PSEUDOMSGCODE = 'PseudoMessageCode',
    /** Indicates the mechanism for pointing to a resource */
    REFERENCEMTD = 'ReferenceMethod',
    /** Provides the data required to find the resource */
    REFERENCEDATA = 'ReferenceData',
    /** Free text */
    TEXT = 'Text',
    /** Indicates the sign/signal type */
    SUBJECT = 'SubjectCode',
    /** Indicates from when the sign/signal is valid,
     *  using an ISO 8601/ RFC 3339 timestamp */
    DATETIME = 'DateTime',
    /** Indicates how long the sign/signal will be valid,
     *  using the ISO 8601 format */
    DURATION = 'Duration',
    /** Specifies the type of object the sign/signal refers to */
    OBJTYPE = 'ObjectType',
    /** Specifies the object location in decimal degrees latitude
     *  i.a.w. ISO 6709 */
    OBJLAT = 'ObjectLatitude',
    /** Specifies the object location in decimal degrees longitude
     *  i.a.w. ISO 6709 */
    OBJLONG = 'ObjectLongitude',
    /** Specifies the size of the object’s first dimension in meters */
    OBJSIZE1 = 'ObjectSizeDim1',
    /** Specifies the size of the object’s second dimension in meters */
    OBJSIZE2 = 'ObjectSizeDim2',
    /** Specifies the object’s orientation in degrees */
    OBJORNT = 'ObjectOrientation'
}
/**
 * Whiteflag message header as defined by the Whiteflag specification
 * @private
 * @wfversion v1-draft.7
 * @wfreference 4 Message Format
 */
interface WfMsgHeader extends SerializableObject {
    /* Required for dynamic creation */
    [key: string]: string | undefined;
    /* Defined header fields
     * for all versions */
    [WfMsgField.PREFIX]?: string;
    [WfMsgField.VERSION]?: string;
    [WfMsgField.ENCRYPTION]?: string;
    [WfMsgField.DURESS]?: string;
    [WfMsgField.MSGCODE]?: string;
    [WfMsgField.REFCODE]?: string;
    [WfMsgField.REFMSG]?: string;
}
/**
 * Whiteflag message body as defined by the Whiteflag specification
 * @private
 * @wfversion v1-draft.7
 * @wfreference 4 Message Format
 */
interface WfMsgBody extends SerializableObject {
    /* Required for dynamic creation */
    [key: string]: string | undefined;
    /* Defined body fields
     * for all versions and message types */
    [WfMsgField.VERIFICATIONMTD]?: string;
    [WfMsgField.VERIFICATIONDATA]?: string;
    [WfMsgField.CRYPTDATATYPE]?: string;
    [WfMsgField.CRYPTDATA]?: string;
    [WfMsgField.PSEUDOMSGCODE]?: string;
    [WfMsgField.SUBJECT]?: string;
    [WfMsgField.DATETIME]?: string;
    [WfMsgField.DURATION]?: string;
    [WfMsgField.OBJTYPE]?: string;
    [WfMsgField.OBJLAT]?: string;
    [WfMsgField.OBJLONG]?: string;
    [WfMsgField.OBJSIZE1]?: string;
    [WfMsgField.OBJSIZE2]?: string;
    [WfMsgField.OBJORNT]?: string;
    [WfMsgField.REFERENCEMTD]?: string;
    [WfMsgField.REFERENCEDATA]?: string;
    [WfMsgField.TEXT]?: string;
}
/**
 * Whiteflag message metaheader fields as used by the WFJSL
 */
enum WfMetaField {
    /** Indicates if the message has been
     * automatically generated */
    AUTOGEN = 'autoGenerated',
    /** The name identifying the underlying blockchain */
    BLOCKCHAIN = 'blockchain',
    /** Indicates' if this message is to be transmitted (TX) to the
     * blockchain or has been received (RX) from the blockchain */
    TX_DIRECTION = 'transceiveDirection',
    /** Indicates if message was succesfully put into a
     * blockchain transaction */
    TX_SUCCESS = 'transmissionSuccess',
    /** The hash of the transaction containing the Whiteflag message,
     * encoded as specified for the blockchain */
    TX_HASH = 'transactionHash',
    /** The timestamp of the message transaction or block
     * containing the Whiteflag message */
    TX_TIME = 'transactionTime',
    /** The index of the message transaction in a block */
    TX_INDEX = 'transactionIndex',
    /** The number of the block the message transaction is in */
    BLOCK_NR = 'blockNumber',
    /** The number of blocks from current block where transaction
     * is in, * until the confirmation maximum is reached */
    BLOCK_DEPTH = 'blockDepth',
    /** Indication whether the message is confirmed,
     * i.e. the minimal block depth has been reached */
    CONFIRMED = 'confirmed',
    /** The address of the blockchain account to which
     * the message is sent (required to determine encryption key) */
    RECIPIENT_ADDR = 'recipientAddress',
    /** The address of the blockchain account from which
     * the message is sent */
    ORIGINATOR_ADDR = 'originatorAddress',
    /** The public key of the blockchain account from which
     * the message is sent */
    ORIGINATOR_PUBKEY = 'originatorPubKey',
    /** Indicates if a valid A-message preceded this message,
     * or if it is itself a valid A-message */
    ORIGINATOR_VALID = 'originatorValid',
    /** Indicates if this messages references other
     * messages correctly */
    REFERENCE_VALID = 'referenceValid',
    /** Indicates if the message complies with the
     * Whiteflag specification */
    FORMAT_VALID = 'formatValid',
    /** Message validation errors */
    ERRORS = 'validationErrors',
    /** The hexadecimal representation of the message
     * in compressed binary encoding, optionally encrypted */
    ENCODED = 'encodedMessage',
    /** The hexadecimal representation of the initialization
     * vector of an encrypted message */
    CRYPTO_IV = 'encryptionInitVector',
    /** The hexadecimal representation of the secret from which
     * the encryption key is derived */
    CRYPTO_IKM = 'encryptionKeyInput'
}
/**
 * Whiteflag message metaheader
 * @remarks The metaheader is not defined by the Whiteflag specification. The
 * entries defined here are the ones as used by Whiteflag JS.
 */
interface WfMetaHeader extends SerializableObject {
    [key: string]: serializable | undefined;
    [WfMetaField.AUTOGEN]?: string;
    [WfMetaField.BLOCKCHAIN]?: string;
    [WfMetaField.TX_DIRECTION]?: string;
    [WfMetaField.TX_SUCCESS]?: boolean;
    [WfMetaField.TX_HASH]?: TransactionHash;
    [WfMetaField.TX_TIME]?: Iso8601;
    [WfMetaField.TX_INDEX]?: number;
    [WfMetaField.BLOCK_NR]?: number;
    [WfMetaField.BLOCK_DEPTH]?: number;
    [WfMetaField.CONFIRMED]?: boolean;
    [WfMetaField.RECIPIENT_ADDR]?: Address;
    [WfMetaField.ORIGINATOR_ADDR]?: Address;
    [WfMetaField.ORIGINATOR_PUBKEY]?: Hex;
    [WfMetaField.ORIGINATOR_VALID]?: boolean;
    [WfMetaField.REFERENCE_VALID]?: boolean;
    [WfMetaField.FORMAT_VALID]?: boolean;
    [WfMetaField.ERRORS]?: string[];
    [WfMetaField.ENCODED]?: Hex;
    [WfMetaField.CRYPTO_IV]?: Hex;
    [WfMetaField.CRYPTO_IKM]?: Hex;
}
