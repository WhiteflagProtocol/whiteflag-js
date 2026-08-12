'use strict';
export { Jws };
import { strToU8a } from "./encoding.js";
import { isBase64u, isObject, isString } from "./checks.js";
import { objDeepCopy, objToB64u, b64uToObj, jsonToObj } from "./objects.js";
const EMPTYSTR = '';
const JWSSEPARATOR = '.';
const REGEX_JWS_FLAT = /e[yw][A-Za-z0-9-_]+/;
const REGEX_JWS_COMPACT = /e[yw][A-Za-z0-9-_]+\.(e[yw][A-Za-z0-9-_]+\.)?[A-Za-z0-9-_]+/;
var JwsFormat;
(function (JwsFormat) {
    JwsFormat["COMPACT"] = "JWS_COMPACT";
    JwsFormat["FLAT"] = "JWS_FLATTENED";
    JwsFormat["FULL"] = "JWS_FULL";
})(JwsFormat || (JwsFormat = {}));
class Jws {
    protected = Object.create(null);
    payload = Object.create(null);
    signature = EMPTYSTR;
    constructor(header, payload, signature = EMPTYSTR) {
        if (!isObject(header))
            throw TypeError('Provided JWS protected header is not an object');
        if (!isObject(payload))
            throw TypeError('Provided JWS payload is not an object');
        if (!isBase64u(signature))
            throw new TypeError('Signature is not base64url encoded');
        this.protected = objDeepCopy(header);
        this.payload = objDeepCopy(payload);
        this.signature = signature;
        if (signature)
            Object.freeze(this);
    }
    static fromPayload(payload) {
        return new this(Object.create(null), payload, EMPTYSTR);
    }
    static fromJSON(jws) {
        return this.fromObject(jsonToObj(jws));
    }
    static fromObject(jws) {
        switch (jwsType(jws)) {
            case JwsFormat.FULL: {
                return new this(jws.protected, jws.payload, jws.signature);
            }
            case JwsFormat.FLAT: {
                return new this(b64uToObj(jws.protected), b64uToObj(jws.payload), jws.signature);
            }
            case JwsFormat.COMPACT: {
                return this.fromCompact(jws);
            }
            default: {
                throw new TypeError('Invalid JWS representation or encoding');
            }
        }
    }
    static fromCompact(jws) {
        if (jwsType(jws) !== JwsFormat.COMPACT) {
            throw new TypeError('Invalid compact serialized JWS string');
        }
        const jwsArray = jws.split(JWSSEPARATOR);
        let header = Object.create(null);
        if (jwsArray.length > 0)
            header = b64uToObj(jwsArray[0]);
        let payload = Object.create(null);
        if (jwsArray.length > 1)
            payload = b64uToObj(jwsArray[1]);
        let signature = EMPTYSTR;
        if (jwsArray.length > 2)
            signature = jwsArray[2];
        return new this(header, payload, signature);
    }
    isSigned() {
        return (this.signature.length > 0);
    }
    getSignInput() {
        if (!this.isSigned()) {
            this.payload.iat = Math.floor(Date.now() / 1000);
        }
        return objToB64u(this.protected) + JWSSEPARATOR + objToB64u(this.payload);
    }
    getBinSignInput() {
        return strToU8a(this.getSignInput());
    }
    setSignAlgorithm(algorithm) {
        if (this.isSigned())
            return false;
        this.protected.alg = algorithm;
        return true;
    }
    setSignature(signature) {
        if (this.isSigned())
            return this;
        if (this.protected.alg === 'none') {
            throw new Error('Cannot sign an unsecured JWS');
        }
        if (!isBase64u(signature)) {
            throw new TypeError('Signature is not base64url encoded');
        }
        if (signature === EMPTYSTR) {
            throw new TypeError('Cannot sign with an empty signature');
        }
        this.signature = signature;
        return Object.freeze(this);
    }
    getSignature() {
        return this.signature;
    }
    toCompact() {
        let compactJws = objToB64u(this.protected)
            + JWSSEPARATOR
            + objToB64u(this.payload);
        if (this.isSigned()) {
            compactJws = compactJws
                + JWSSEPARATOR
                + this.signature;
        }
        return compactJws;
    }
    toFlat() {
        return {
            protected: objToB64u(this.protected),
            payload: objToB64u(this.payload),
            signature: this.signature
        };
    }
    toFull() {
        return {
            protected: this.protected,
            payload: this.payload,
            signature: this.signature
        };
    }
    toObject() {
        return this.toFull();
    }
    toJSON() {
        return JSON.stringify(this.toObject());
    }
}
function jwsType(jws) {
    if (isString(jws) && REGEX_JWS_COMPACT.test(jws)) {
        return JwsFormat.COMPACT;
    }
    if (isObject(jws)) {
        if (isObject(jws.protected) && isObject(jws.payload)) {
            return JwsFormat.FULL;
        }
        if (isString(jws.protected) && REGEX_JWS_FLAT.test(jws.protected)
            && isString(jws.payload) && REGEX_JWS_FLAT.test(jws.payload)) {
            return JwsFormat.FLAT;
        }
    }
    return null;
}
