'use strict';
export { WfMessage, getMessageType };
import { WfMsgType, WfMsgField, WfMetaField, WfRuntimeError, WfProtocolError, WfErrorCode } from '@whiteflagprotocol/common';
import { WfCoreMessage, validateMessage } from '@whiteflagprotocol/core';
import { BinaryBuffer, isSerializable, isObject } from '@whiteflagprotocol/util';
import { jsonToObj, b64ToStr, deepCopy } from '@whiteflagprotocol/util';
const unalterableMeta = new Set([WfMetaField.AUTOGEN, WfMetaField.TX_HASH, WfMetaField.ORIGINATOR_ADDR]);
class WfMessage extends WfCoreMessage {
    #data;
    #meta;
    #id;
    constructor(data, binary, id, ddat = Symbol('WfMessage')) {
        super(data, binary, id, ddat);
        this.#data = super.getDataReference(ddat);
        this.#meta = this.#data.MetaHeader;
        this.#id = id || this.#meta[WfMetaField.TX_HASH] || super.id;
    }
    get id() {
        return this.#id;
    }
    get blockchain() {
        return this.getMeta(WfMetaField.BLOCKCHAIN);
    }
    get originator() {
        return this.getMeta(WfMetaField.ORIGINATOR_ADDR);
    }
    get recipient() {
        return this.getMeta(WfMetaField.RECIPIENT_ADDR);
    }
    static create(type, version = '1', txHash) {
        const data = {
            MetaHeader: checkMetaHeader(Object.create(null), txHash),
            MessageHeader: this.generateHeader(type, version),
            MessageBody: this.generateBody(type, version)
        };
        return new this(data, BinaryBuffer.empty(), txHash);
    }
    static deserialize(data, txHash) {
        return this.fromJson(b64ToStr(data), txHash);
    }
    static fromJson(message, txHash) {
        return this.fromObject(jsonToObj(message), txHash);
    }
    static fromObject(message, txHash) {
        const errors = validateMessage(message);
        if (errors.length > 0)
            throw new WfProtocolError('Invalid message', errors, WfErrorCode.FORMAT);
        message.MetaHeader = checkMetaHeader(message.MetaHeader, txHash);
        const wfMessage = this.create(message.MessageHeader[WfMsgField.MSGCODE], message.MessageHeader[WfMsgField.VERSION], txHash || message.MetaHeader[WfMetaField.TX_HASH]);
        wfMessage.setHeader(message.MessageHeader);
        wfMessage.setBody(message.MessageBody);
        wfMessage.setMetaHeader(message.MetaHeader);
        return wfMessage;
    }
    static fromBinary(message, txHash) {
        const meta = checkMetaHeader(Object.create(null), txHash);
        const header = this.extractHeader(message);
        const body = this.generateBody(WfMsgType.unknown, header[WfMsgField.VERSION]);
        const data = {
            MetaHeader: meta,
            MessageHeader: header,
            MessageBody: body
        };
        return new this(data, message, txHash);
    }
    static fromHex(message, txHash) {
        return this.fromBinary(BinaryBuffer.fromHex(message), txHash);
    }
    static fromU8a(message, txHash) {
        return this.fromBinary(BinaryBuffer.fromU8a(message), txHash);
    }
    getType() {
        return getMessageType(this);
    }
    checkMeta(fieldName) {
        if (Object.hasOwn(this.#meta, fieldName)) {
            if (this.#meta[fieldName] !== undefined)
                return true;
        }
        return false;
    }
    getMeta(fieldName) {
        if (this.checkMeta(fieldName)) {
            return this.#meta[fieldName];
        }
        return null;
    }
    setMeta(fieldName, value) {
        if (!isSerializable(value))
            return false;
        if (Object.hasOwn(this.#meta, fieldName) && !!this.#meta[fieldName]) {
            if (unalterableMeta.has(fieldName))
                return false;
        }
        this.#meta[fieldName] = value;
        if (fieldName === WfMetaField.TX_HASH) {
            if (typeof value === 'string')
                this.#id = value;
        }
        return true;
    }
    getMetaHeader() {
        return deepCopy(this.#meta);
    }
    setMetaHeader(meta) {
        for (const [field, value] of Object.entries(meta)) {
            this.setMeta(field, value);
        }
        return true;
    }
}
function getMessageType(message) {
    if (!message.type)
        return 'unknown';
    let reference = '';
    let subject = '';
    if (message.type !== WfMsgType.T) {
        const ri = message.getHeaderField(WfMsgField.REFCODE);
        reference = ri ? `(${ri})` : '';
        const sc = message.getBodyField(WfMsgField.SUBJECT);
        const cd = message.getBodyField(WfMsgField.CRYPTDATATYPE);
        const vm = message.getBodyField(WfMsgField.VERIFICATIONMTD);
        const rm = message.getBodyField(WfMsgField.REFERENCEMTD);
        subject = sc || cd || vm || rm || '';
    }
    return `${message.type}${subject}${reference}`;
}
function checkMetaHeader(meta, txHash) {
    if (!isObject(meta)) {
        meta = Object.create(null);
    }
    if (txHash) {
        if (!meta.transactionHash) {
            meta.transactionHash = txHash;
        }
        else if (meta.transactionHash !== txHash) {
            throw new WfRuntimeError(`Message transaction hash ${meta.transactionHash} does not match message identifier ${txHash}`);
        }
    }
    return meta;
}
