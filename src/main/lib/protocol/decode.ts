'use strict';
/**
 * @module main/processing/decode
 * @summary Whiteflag JS main decoding module
 * @todo Complete decoding functions
 */
export {
    initDecoding,
    createDecodeMsgChain
};

/* Dependencies */
import { FunctionChain, ignore } from '@whiteflagprotocol/util';
import { Address, WfMsgType, WfMsgField, WfMetaField, WfCryptoMethod, WfCryptoIVDataType, WfProtocolError, WfErrorCode, WfRuntimeError, handleError } from '@whiteflagprotocol/common';

/* Package modules */
import { WfState } from '../state.ts';
import { WfMessage } from '../message.ts';
import { checkAccount } from './accounts.ts';

/* Related singleton classes */
let wfState: WfState;

/* Initialization flag */
let _init: boolean = false;

/* MAIN FUNCTIONS */
/**
 * Initializes the decoding processing module
 * @returns `true` if succesfully initialized
 */
async function initDecoding(): Promise<boolean> {
    try {
        wfState = await WfState.readyInstance();
    } catch(err) {
        handleError(err, 'Could not initialize decoding processing module');
    }
    return _init = true;
}
/**
 * Create processing chain to decode an incoming message
 */
function createDecodeMsgChain(): FunctionChain<any> {
    checkInit();
    return FunctionChain.create().add(checkMsgMetadata).add(checkMsgAccount).add(getMsgIV).add(decodeMsg);
}
/**
 * Decodes a Whiteflag message
 * @param message the Whiteflag message to decode
 * @returns the decoded message
 * @todo Complete message decoding function for encrypted messages
 */
async function decodeMsg(message: WfMessage): Promise<WfMessage | undefined> {
    /* Just decode if not encrypted */
    if (!message.encrypted) return message.decode();

    /* Option 1. Try originators for pre-shared key */

    /* Option 2. Try won address for negotiated key */
    for (const address of wfState.getOwnAccounts()) {
        ignore(address);
    }
}

/* CHAIN FUNCTIONS */
/**
 * Checks the metadata of the Whiteflag message
 * @param message the message of which to check the metadata
 * @returns the encoded message for further processing
 */
async function checkMsgMetadata(message: WfMessage): Promise<WfMessage | undefined> {   // NOSONAR typescript:S7503
    let errors: string[] = [];
    if (!message.blockchain) errors.push(`Missing blockchain name`);
    if (!message.originator) errors.push(`Missing originator address`);
    if (errors.length > 0) {
        throw new WfProtocolError(`Incomplete metadata of message ${message.id}`, errors, WfErrorCode.METADATA);
    }
    return message;
}
/**
 * Checks if the sending account of a Whiteflag message is known
 * @param message the message for which to check the account
 * @returns the encoded message for further processing
 */
async function checkMsgAccount(message: WfMessage): Promise<WfMessage | undefined> {
    const valid = await checkAccount(message.blockchain as string, message.originator as Address);
    message.setMeta(WfMetaField.ORIGINATOR_VALID, valid);
    return message;
}
/**
 * Gets the initialization vector for an encrypted Whiteflag message
 * @param message the message that requires an initialization vector
 * @returns the message with the initialization vector in its metadata
 */
async function getMsgIV(message: WfMessage): Promise<WfMessage | undefined> {   // NOSONAR typescript:S7503
    /* Check if encrypted and initialization vector already known */
    if (message.encryption === WfCryptoMethod.none || message.getMeta(WfMetaField.CRYPTO_IV)) {
        return message;
    }
    /* Unknown initialization vector; check for K message on queue */
    const iv = getIVfromQueue(message.id, WfCryptoIVDataType[message.encryption]);

    /* If no initialization vector; put message on queue and stop further processing*/
    if (!iv) {
        wfState.putOnQueue(message);
        return;
    }
    /* Found initialization vector; add to message metadata */
    message.setMeta(WfMetaField.CRYPTO_IV, iv);
    return message;
}

/* PRIVATE MODULE FUNCTIONS */
/**
 * Checks if this module has been initialized
 * @private
 */
function checkInit(): boolean {
    if (!_init) throw new WfRuntimeError(`Decoding processing module has not been initialized`);
    return _init;
}
/**
 * Gets the initialization vector from a queued K message
 * @private
 * @param reference the transaction hash the K message should reference
 * @param datatype the crypto data type the K message should contain
 * @returns the initialization vector or `undefined` if not found
 * @todo Evaluate references if multiple K messages are returned from queue
 */
function getIVfromQueue(reference: string, datatype: string): string | undefined {
    /* Get K messages from queue */
    const cryptoMessages = wfState.getQueuedByRef(reference as string, WfMsgType.K);

    /* Get the initialization vector from found K messages */
    let iv: string | null | undefined;
    for (const message of cryptoMessages) {
        if (message.get(WfMsgField.CRYPTDATATYPE) === datatype) {
            iv = message.get(WfMsgField.CRYPTDATA);
            if (iv) {
                /* Remove K message from queue and return initialization vector */
                wfState.removeFromQueue(message);
                return iv;
            }
        }
    }
}
/**
 * Gets the input key material for an encrypted message
 * @private
 * @param message the Whiteflag message to encrypt or decrypt
 * @returns the input key material
 * @todo Complete IKM retrieval function
 */
function getMsgIKM(message: WfMessage): WfMessage {
    if (message.encrypted) {
        /* Check IKM */
    }
    return message;
}
