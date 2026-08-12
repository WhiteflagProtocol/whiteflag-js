'use strict';
export { createDecodeMsgChain };
import { FunctionChain } from '@whiteflagprotocol/util';
import { WfMsgType, WfMsgField, WfMetaField, WfCryptoMethod, WfCryptoIVDataType, WfProtocolError, WfErrorCode } from '@whiteflagprotocol/common';
import { WfState } from "../state.js";
import { checkAccount } from "./accounts.js";
let wfState;
async function createDecodeMsgChain() {
    wfState = await WfState.readyInstance();
    return FunctionChain.create().add(checkMsgMetadata).add(checkMsgAccount).add(getMsgIV).add(decodeMsg);
}
async function decodeMsg(message) {
    if (!message.encrypted)
        return message.decode();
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
