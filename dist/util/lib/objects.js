'use strict';
export { objHas, objHasNot, objIsEmpty, objContains, objDeepEquals, objDeepClone, objDeepCopy, objToJson, objToMap, objToB64, objToB64u, objToU8a, jsonToObj, jsonToMap, mapToObj, mapToJson, mapToU8a, b64ToObj, b64uToObj, u8aToObj, u8aToMap };
import { arrayDeepEquals } from "./arrays.js";
import { isArray, isObject } from "./checks.js";
import { b64ToStr, b64uToStr, strToB64, strToB64u, strToU8a, u8aToStr } from "./encoding.js";
const illegalKeys = new Set(['__proto__', 'constructor', 'prototype']);
function objHas(obj, key) {
    if (!isObject(obj))
        throw new TypeError('Not an object');
    return Object.hasOwn(obj, key);
}
function objHasNot(obj, key) {
    if (!isObject(obj))
        throw new TypeError('Not an object');
    return !Object.hasOwn(obj, key);
}
function objIsEmpty(obj) {
    if (!isObject(obj))
        throw new TypeError('Not an object');
    return (Object.keys(obj).length === 0);
}
function objContains(obj, sub) {
    if (objIsEmpty(sub))
        return true;
    if (objIsEmpty(obj))
        return false;
    const keys = Object.keys(sub);
    for (const k of keys) {
        if (!Object.hasOwn(obj, k))
            return false;
        if (!objContainsObj(obj[k], sub[k]))
            return false;
    }
    return true;
}
function objDeepEquals(obj1, obj2) {
    if (obj1 === obj2)
        return true;
    if (obj1 === null || obj2 === null)
        return false;
    if (typeof obj1 === 'object' && typeof obj2 === 'object') {
        return objDeepEqualsObj(obj1, obj2);
    }
    return false;
}
function objDeepClone(obj) {
    return structuredClone(obj);
}
function objDeepCopy(obj) {
    if (obj === null)
        return null;
    switch (typeof obj) {
        case 'undefined': {
            return null;
        }
        case 'boolean':
        case 'string': {
            return obj;
        }
        case 'number': {
            if (Number.isFinite(obj))
                return obj;
            return String(obj);
        }
        case 'object': {
            return objDeepCopyObj(obj);
        }
    }
    return String(obj);
}
function objToB64(obj) {
    return strToB64(JSON.stringify(obj));
}
function objToB64u(obj) {
    return strToB64u(JSON.stringify(obj));
}
function b64ToObj(base64) {
    return jsonToObj(b64ToStr(base64));
}
function b64uToObj(base64u) {
    return jsonToObj(b64uToStr(base64u));
}
function objToJson(obj) {
    return JSON.stringify(obj);
}
function objToMap(obj) {
    if (!isObject(obj))
        throw new TypeError('Not an object');
    return new Map(Object.entries(obj));
}
function jsonToObj(json) {
    try {
        return Object.assign(Object.create(null), JSON.parse(json, (key, value) => {
            if (illegalKeys.has(key))
                throw TypeError(`JSON contains illegal key: ${key}`);
            return value;
        }));
    }
    catch (err) {
        throw new TypeError(`Cannot convert JSON to JavaScript object: ${err?.message}`, { cause: err });
    }
}
function jsonToMap(json) {
    return new Map(Object.entries(jsonToObj(json)));
}
function mapToObj(map) {
    for (const key of illegalKeys) {
        if (map.has(key))
            throw TypeError(`Map contains illegal key: ${key}`);
    }
    return objDeepCopy(Object.fromEntries(map));
}
function mapToJson(map) {
    return JSON.stringify(Object.fromEntries(map));
}
function mapToU8a(map) {
    return strToU8a(mapToJson(map));
}
function objToU8a(obj) {
    return strToU8a(JSON.stringify(obj));
}
function u8aToMap(u8array) {
    return objToMap(u8aToObj(u8array));
}
function u8aToObj(u8array) {
    return jsonToObj(u8aToStr(u8array));
}
function objContainsObj(obj, sub) {
    if (obj === sub)
        return true;
    if (obj === null || sub === null)
        return false;
    if (typeof sub === 'object' && typeof obj === 'object') {
        if (isArray(obj)) {
            if (!isArray(sub))
                return false;
            return arrayDeepEquals(obj, sub);
        }
        return objContains(obj, sub);
    }
    return false;
}
function objDeepEqualsObj(obj1, obj2) {
    if (isArray(obj1)) {
        if (!isArray(obj2))
            return false;
        return arrayDeepEquals(obj1, obj2);
    }
    const k1 = Object.keys(obj1);
    const k2 = Object.keys(obj2);
    if (k1.length !== k2.length)
        return false;
    for (const k of k1) {
        if (!Object.hasOwn(obj2, k))
            return false;
        if (!objDeepEquals(obj1[k], obj2[k]))
            return false;
    }
    return true;
}
function objDeepCopyObj(obj) {
    if (isArray(obj))
        return obj.map(objDeepCopy);
    if (obj instanceof Set)
        return objDeepCopy(Array.from(obj));
    if (obj instanceof Map)
        return objDeepCopy(Object.fromEntries(obj));
    if (obj instanceof Date)
        return obj.toISOString();
    if (obj instanceof RegExp)
        return obj.toString();
    const copy = Object.create(null);
    for (const [k, o] of Object.entries(obj)) {
        copy[k] = objDeepCopy(o);
    }
    return copy;
}
