'use strict';
export { initDecoding, createDecodeMsgChain };
import { FunctionChain, ignore } from '@whiteflagprotocol/util';
import { WfMsgType, WfMsgField, WfMetaField, WfCryptoMethod, WfCryptoIVDataType, WfProtocolError, WfErrorCode, WfRuntimeError, handleError } from '@whiteflagprotocol/common';
import { WfState } from "../state.js";
import { checkAccount } from "./accounts.js";
let wfState;
let _init = false;
async function initDecoding() {
    try {
        wfState = await WfState.readyInstance();
    }
    catch (err) {
        handleError(err, 'Could not initialize decoding processing module');
    }
    return _init = true;
}
function createDecodeMsgChain() {
    checkInit();
    return FunctionChain.create().add(checkMsgMetadata).add(checkMsgAccount).add(getMsgIV).add(decodeMsg);
}
async function decodeMsg(message) {
    if (!message.encrypted)
        return message.decode();
    for (const address of wfState.getOwnAccounts()) {
        ignore(address);
    }
}
async function checkMsgMetadata(message) {
    let errors = [];
    if (!message.blockchain)
        errors.push(`Missing blockchain name`);
    if (!message.originator)
        errors.push(`Missing originator address`);
    if (errors.length > 0) {
        throw new WfProtocolError(`Incomplete metadata of message ${message.id}`, errors, WfErrorCode.METADATA);
    }
    return message;
}
async function checkMsgAccount(message) {
    const valid = await checkAccount(message.blockchain, message.originator);
    message.setMeta(WfMetaField.ORIGINATOR_VALID, valid);
    return message;
}
async function getMsgIV(message) {
    if (message.encryption === WfCryptoMethod.none || message.getMeta(WfMetaField.CRYPTO_IV)) {
        return message;
    }
    const iv = getIVfromQueue(message.id, WfCryptoIVDataType[message.encryption]);
    if (!iv) {
        wfState.putOnQueue(message);
        return;
    }
    message.setMeta(WfMetaField.CRYPTO_IV, iv);
    return message;
}
function checkInit() {
    if (!_init)
        throw new WfRuntimeError(`Decoding processing module has not been initialized`);
    return _init;
}
function getIVfromQueue(reference, datatype) {
    const cryptoMessages = wfState.getQueuedByRef(reference, WfMsgType.K);
    let iv;
    for (const message of cryptoMessages) {
        if (message.get(WfMsgField.CRYPTDATATYPE) === datatype) {
            iv = message.get(WfMsgField.CRYPTDATA);
            if (iv) {
                wfState.removeFromQueue(message);
                return iv;
            }
        }
    }
}
function getMsgIKM(message) {
    if (message.encrypted) {
    }
    return message;
}
