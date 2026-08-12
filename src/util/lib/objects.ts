'use strict';
/**
 * @module util/objects
 * @summary Whiteflag JS objects utility module
 */
export {
    objHas,
    objHasNot,
    objIsEmpty,
    objContains,
    objDeepEquals,
    objDeepClone,
    objDeepCopy,
    objToJson,
    objToMap,
    objToB64,
    objToB64u,
    objToU8a,
    jsonToObj,
    jsonToMap,
    mapToObj,
    mapToJson,
    mapToU8a,
    b64ToObj,
    b64uToObj,
    u8aToObj,
    u8aToMap
};

/* Package modules */
import { arrayDeepEquals } from './arrays.ts';
import { isArray, isObject } from './checks.ts';
import { b64ToStr, b64uToStr, strToB64, strToB64u, strToU8a, u8aToStr } from './encoding.ts';
import { ByteArray, Base64, Base64url, Json, Serializable, SerializableArray, SerializableObject, serializable, primitive } from './types.ts';

/* Constants */
const illegalKeys = new Set(['__proto__', 'constructor', 'prototype']);

/* MODULE FUNCTIONS */
/**
 * Checks if an object has a property identified by key
 * @param obj the object to check
 * @param key the name of the property
 * @returns `true` if property exists, else `false`
 * @throws if first argument is not an object
 */
function objHas(obj: object, key: string): boolean {
    if (!isObject(obj)) throw new TypeError('Not an object');
    return Object.hasOwn(obj, key);
}
/**
 * Checks if an object does not have a property identified by key
 * @param obj the object to check
 * @param key the name of the missing property
 * @returns `true` if property does not exists, else `false`
 * @throws if first argument is not an object
 */
function objHasNot(obj: object, key: string): boolean {
    if (!isObject(obj)) throw new TypeError('Not an object');
    return !Object.hasOwn(obj, key);
}
/**
 * Checks if an object is empty
 * @param obj the object to check
 * @returns `true` if empty, else `false`
 * @throws if not an object
 */
function objIsEmpty(obj: object): boolean {
    if (!isObject(obj)) throw new TypeError('Not an object');
    return (Object.keys(obj).length === 0);
}
/**
 * Checks if one object (the superset) fully contains an other object (the subset)
 * @param obj the superset object that may contain of the subset object
 * @param sub the subset object that may be contained by the the superset object
 * @returns `true` if the superset fully contains the subset, else `false`
 */
function objContains(obj: SerializableObject | {}, sub: SerializableObject | {}): boolean {
    /* Empty object is always a subset, non-empty query is a superset of empty object */
    if (objIsEmpty(sub)) return true;
    if (objIsEmpty(obj)) return false;
  
    /* Check the keys of the subset */
    const keys = Object.keys(sub) as (keyof typeof sub)[];
    for (const k of keys) {
        if (!Object.hasOwn(obj, k)) return false;
        if (!objContainsObj(obj[k], sub[k])) return false;
    }
    return true;
}
/**
 * Deeply compares serializable objects by value for equality
 * @param obj1 the first object
 * @param obj2 the second object 
 * @returns `true` if deeply equal, else `false`
 */
function objDeepEquals(obj1: Serializable, obj2: Serializable): boolean {
    /* Deal with primitives, equal references and null */
    if (obj1 === obj2) return true;
    if (obj1 === null || obj2 === null) return false;

    /* Compare objects */
    if (typeof obj1 === 'object' && typeof obj2 === 'object') {
        return objDeepEqualsObj(obj1, obj2);
    }
    return false;
}
/**
 * Creates a deep clone of a serializable object
 * @param obj the object to copy
 * @returns a deep clone of the object
 * @remarks This is a type-safe wrapper for the native JavaScript
 * `structuredClone` function. Use `objDeepCopy` if the original object
 * is not, or unknown to be, serializable.
 */
function objDeepClone(obj: Serializable): Serializable {
    return structuredClone(obj);
}
/**
 * Creates a serializable deep copy of an object
 * @param obj the object to copy
 * @returns  a plain serializable deep copy of the object
 * @remarks Copies of objects created by this function are without any
 * inherited properties to prevent prototype poisoning. Complex objects
 * (Map, Set, Date, RegExp) are converted to plain objects or a primitive
 * value, allowing the deep copy to be serialized.
 */
function objDeepCopy(obj: object): SerializableObject;
function objDeepCopy(obj: primitive): serializable;
function objDeepCopy(obj: serializable): serializable;
function objDeepCopy(obj: Serializable): Serializable;
function objDeepCopy(obj: SerializableObject): SerializableObject;
function objDeepCopy(obj: SerializableArray): SerializableArray;
function objDeepCopy(obj: Array<unknown>): SerializableArray;
function objDeepCopy(obj: Set<unknown>): SerializableArray;
function objDeepCopy(obj: Map<unknown,unknown>): SerializableObject;
function objDeepCopy(obj: Date): string;
function objDeepCopy(obj: RegExp): string;
function objDeepCopy(obj: undefined): null;
function objDeepCopy(obj: unknown): Serializable {
    if (obj === null) return null;
    switch (typeof obj) {
        case 'undefined': {
            return null;
        }
        case 'boolean':
        case 'string': {
            return obj;
        }
        case 'number': {
            if (Number.isFinite(obj)) return obj;
            return String(obj);
        }
        case 'object': {
            return objDeepCopyObj(obj);
        }
    }
    return String(obj);     // NOSONAR typescript:S6551
}
/**
 * Creates a base64 encoded JSON serialized object
 * @param obj the object to be base64 encoded
 * @returns a base64 encoded JSON serialized object
 */
function objToB64(obj: object): Base64 {
    return strToB64(JSON.stringify(obj));
}
/**
 * Creates a base64url encoded JSON serialized object
 * @param obj the object to be base64url encoded
 * @returns a base64url encoded JSON serialized object
 */
function objToB64u(obj: object): Base64url {
    return strToB64u(JSON.stringify(obj));
}
/**
 * Creates an object from a base64 encoded JSON serialized object
 * @param base64 a base64 encoded JSON serialized object
 * @returns a plain object with the data from the JSON object
 */
function b64ToObj(base64: Base64): SerializableObject {
    return jsonToObj(b64ToStr(base64));
}
/**
 * Creates an object from a base64url encoded JSON serialized object
 * @param base64u a base64url encoded JSON serialized object
 * @returns a plain object with the data from the JSON object
 */
function b64uToObj(base64u: Base64url): SerializableObject {
    return jsonToObj(b64uToStr(base64u));
}
/**
 * Creates a JSON serialized object from an object
 * @param obj the object to be stringified
 * @returns a JSON serialized object
 * @remarks Just a wrapper for `JSON.stringify`, included for completeness
 */
function objToJson(obj: object): Json {
    return JSON.stringify(obj);
}
/**
 * Creates a map from an obejct
 * @param obj the object to be transformed to a map
 * @returns a map
 */
function objToMap(obj: object): Map<string,any> {
    if (!isObject(obj)) throw new TypeError('Not an object');
    return new Map(Object.entries(obj));
}
/**
 * Creates an object from a JSON serialized object
 * @param json the JSON serialized object
 * @returns a plain object with the JSON data
 * @throws if the JSON serialized object contains illegal keys
 * @remarks This function is prefered over using `JSON.parse` directly,
 * because it creates an object without any inherited properties to prevent
 * prototype poisoning.
 */
function jsonToObj(json: Json): SerializableObject {
    try {
        /* Create object without prototype from JSON serialized object */
        return Object.assign(Object.create(null), JSON.parse(json, (key, value) => {
            /* Check for illegal keys */
            if (illegalKeys.has(key)) throw TypeError(`JSON contains illegal key: ${key}`);
            return value;
        }));
    } catch(err: any) {
        throw new TypeError(`Cannot convert JSON to JavaScript object: ${err?.message}`, { cause: err });
    }
}
/**
 * Creates a map from a JSON serialized object
 * @param json the JSON serialized object
 * @returns a map with  with the JSON data
 */
function jsonToMap(json: Json): Map<string,any> {
    return new Map(Object.entries(jsonToObj(json)));
}
/**
 * Creates an object from a map
 * @param map the map to transform to an object
 * @returns a plain object with the data from the map
 * @throws if the map contains illegal keys
 * @remarks This function creates an object without any inherited properties
 * to prevent prototype poisoning.
 */
function mapToObj(map: Map<string,any>): SerializableObject {
    for (const key of illegalKeys) {
        /* Checks for illegal keys in map */
        if (map.has(key)) throw TypeError(`Map contains illegal key: ${key}`);
    }
    /* Create object without prototype from map */
    return objDeepCopy(Object.fromEntries(map));
}
/**
 * Creates a JSON serialized object from a map
 * @param map the map to be stringified
 * @returns a JSON serialized object
 */
function mapToJson(map: Map<string,any>): Json {
    return JSON.stringify(Object.fromEntries(map));
}
/**
 * Creates a byte array of JSON serialized map
 * @param map the map to be binary encoded
 * @returns a binary encoded map
 */
function mapToU8a(map: Map<string,any>): ByteArray {
    return strToU8a(mapToJson(map));
}
/**
 * Creates a byte array with a JSON serialized object
 * @param obj the object to be binary encoded
 * @returns a binary encoded object
 */
function objToU8a(obj: object): ByteArray {
    return strToU8a(JSON.stringify(obj));
}
/**
 * Creates a map from a byte array with a JSON serialized object
 * @param u8array a binary encoded JSON serialized object
 * @returns a map with the decoded binary data
 */
function u8aToMap(u8array: Uint8Array): Map<string,any> {
    return objToMap(u8aToObj(u8array));
}
/**
 * Creates an object from a byte array with a JSON serialized object
 * @param u8array a binary encoded JSON serialized object
 * @returns a plain object with the decoded binary data
 */
function u8aToObj(u8array: Uint8Array): SerializableObject {
    return jsonToObj(u8aToStr(u8array));
}

/* PRIVATE FUNCTIONS */
/**
 * Checks if one value or superset object equals or one fully contains the other value or subset object
 * @private
 * @param obj the superset value or object that equals or contains of the subset value or object
 * @param sub the subset value or object that equals the superset value or is contained by the superset object
 * @returns `true` if the superset equals or fully contains the subset, else `false`
 */
function objContainsObj(obj: Serializable, sub: Serializable): boolean {
    /* Deal with primitives, equal references and null */
    if (obj === sub) return true;
    if (obj === null || sub === null) return false;

    /* Compare objects and arrays */
   if (typeof sub === 'object' && typeof obj === 'object') {
        if (isArray(obj)) {
            if (!isArray(sub)) return false;
            return arrayDeepEquals(obj, sub);
        }
        return objContains(obj, sub);
    }
    return false;
}
/**
 * Checks if two objects are deeply equal
 * @private
 * @param obj1 the first object
 * @param obj2 the second object
 * @returns `true` if deeply equal, else `false`
 */
function objDeepEqualsObj(obj1: object, obj2: object): boolean {
    /* Compare serializable arrays */
    if (isArray(obj1)) {
        if (!isArray(obj2)) return false;
        return arrayDeepEquals(obj1, obj2);
    }
    /* Compare serializable objects */
    const k1 = Object.keys(obj1) as (keyof typeof obj1)[];
    const k2 = Object.keys(obj2) as (keyof typeof obj2)[];
    if (k1.length !== k2.length) return false;
    for (const k of k1) {
        if (!Object.hasOwn(obj2, k)) return false;
        if (!objDeepEquals(obj1[k], obj2[k])) return false;
    }
    return true;
}
/**
 * Creates a serializable deep copy of an object
 * @private
 * @param obj the object to copy
 * @returns a serializable object
 */
function objDeepCopyObj(obj: object): Serializable {
    /* Array: calls itself on each element of an array */
    if (isArray(obj)) return obj.map(objDeepCopy);

    /* Convert complex objects */
    if (obj instanceof Set) return objDeepCopy(Array.from(obj));
    if (obj instanceof Map) return objDeepCopy(Object.fromEntries(obj));
    if (obj instanceof Date) return obj.toISOString();
    if (obj instanceof RegExp) return obj.toString();

    /* Create object copy */
    const copy = Object.create(null);
    for (const [k, o] of Object.entries(obj)) {
        copy[k] = objDeepCopy(o);
    }
    return copy;
}
