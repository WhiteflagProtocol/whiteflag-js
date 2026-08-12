/**
 * @module util/objects
 * @summary Whiteflag JS objects utility module
 */
export { objHas, objHasNot, objIsEmpty, objContains, objDeepEquals, objDeepClone, objDeepCopy, objToJson, objToMap, objToB64, objToB64u, objToU8a, jsonToObj, jsonToMap, mapToObj, mapToJson, mapToU8a, b64ToObj, b64uToObj, u8aToObj, u8aToMap };
import { ByteArray, Base64, Base64url, Json, Serializable, SerializableArray, SerializableObject, serializable, primitive } from './types.ts';
/**
 * Checks if an object has a property identified by key
 * @param obj the object to check
 * @param key the name of the property
 * @returns `true` if property exists, else `false`
 * @throws if first argument is not an object
 */
declare function objHas(obj: object, key: string): boolean;
/**
 * Checks if an object does not have a property identified by key
 * @param obj the object to check
 * @param key the name of the missing property
 * @returns `true` if property does not exists, else `false`
 * @throws if first argument is not an object
 */
declare function objHasNot(obj: object, key: string): boolean;
/**
 * Checks if an object is empty
 * @param obj the object to check
 * @returns `true` if empty, else `false`
 * @throws if not an object
 */
declare function objIsEmpty(obj: object): boolean;
/**
 * Checks if one object (the superset) fully contains an other object (the subset)
 * @param obj the superset object that may contain of the subset object
 * @param sub the subset object that may be contained by the the superset object
 * @returns `true` if the superset fully contains the subset, else `false`
 */
declare function objContains(obj: SerializableObject | {}, sub: SerializableObject | {}): boolean;
/**
 * Deeply compares serializable objects by value for equality
 * @param obj1 the first object
 * @param obj2 the second object
 * @returns `true` if deeply equal, else `false`
 */
declare function objDeepEquals(obj1: Serializable, obj2: Serializable): boolean;
/**
 * Creates a deep clone of a serializable object
 * @param obj the object to copy
 * @returns a deep clone of the object
 * @remarks This is a type-safe wrapper for the native JavaScript
 * `structuredClone` function. Use `objDeepCopy` if the original object
 * is not, or unknown to be, serializable.
 */
declare function objDeepClone(obj: Serializable): Serializable;
/**
 * Creates a serializable deep copy of an object
 * @param obj the object to copy
 * @returns  a plain serializable deep copy of the object
 * @remarks Copies of objects created by this function are without any
 * inherited properties to prevent prototype poisoning. Complex objects
 * (Map, Set, Date, RegExp) are converted to plain objects or a primitive
 * value, allowing the deep copy to be serialized.
 */
declare function objDeepCopy(obj: object): SerializableObject;
declare function objDeepCopy(obj: primitive): serializable;
declare function objDeepCopy(obj: serializable): serializable;
declare function objDeepCopy(obj: Serializable): Serializable;
declare function objDeepCopy(obj: SerializableObject): SerializableObject;
declare function objDeepCopy(obj: SerializableArray): SerializableArray;
declare function objDeepCopy(obj: Array<unknown>): SerializableArray;
declare function objDeepCopy(obj: Set<unknown>): SerializableArray;
declare function objDeepCopy(obj: Map<unknown, unknown>): SerializableObject;
declare function objDeepCopy(obj: Date): string;
declare function objDeepCopy(obj: RegExp): string;
declare function objDeepCopy(obj: undefined): null;
/**
 * Creates a base64 encoded JSON serialized object
 * @param obj the object to be base64 encoded
 * @returns a base64 encoded JSON serialized object
 */
declare function objToB64(obj: object): Base64;
/**
 * Creates a base64url encoded JSON serialized object
 * @param obj the object to be base64url encoded
 * @returns a base64url encoded JSON serialized object
 */
declare function objToB64u(obj: object): Base64url;
/**
 * Creates an object from a base64 encoded JSON serialized object
 * @param base64 a base64 encoded JSON serialized object
 * @returns a plain object with the data from the JSON object
 */
declare function b64ToObj(base64: Base64): SerializableObject;
/**
 * Creates an object from a base64url encoded JSON serialized object
 * @param base64u a base64url encoded JSON serialized object
 * @returns a plain object with the data from the JSON object
 */
declare function b64uToObj(base64u: Base64url): SerializableObject;
/**
 * Creates a JSON serialized object from an object
 * @param obj the object to be stringified
 * @returns a JSON serialized object
 * @remarks Just a wrapper for `JSON.stringify`, included for completeness
 */
declare function objToJson(obj: object): Json;
/**
 * Creates a map from an obejct
 * @param obj the object to be transformed to a map
 * @returns a map
 */
declare function objToMap(obj: object): Map<string, any>;
/**
 * Creates an object from a JSON serialized object
 * @param json the JSON serialized object
 * @returns a plain object with the JSON data
 * @throws if the JSON serialized object contains illegal keys
 * @remarks This function is prefered over using `JSON.parse` directly,
 * because it creates an object without any inherited properties to prevent
 * prototype poisoning.
 */
declare function jsonToObj(json: Json): SerializableObject;
/**
 * Creates a map from a JSON serialized object
 * @param json the JSON serialized object
 * @returns a map with  with the JSON data
 */
declare function jsonToMap(json: Json): Map<string, any>;
/**
 * Creates an object from a map
 * @param map the map to transform to an object
 * @returns a plain object with the data from the map
 * @throws if the map contains illegal keys
 * @remarks This function creates an object without any inherited properties
 * to prevent prototype poisoning.
 */
declare function mapToObj(map: Map<string, any>): SerializableObject;
/**
 * Creates a JSON serialized object from a map
 * @param map the map to be stringified
 * @returns a JSON serialized object
 */
declare function mapToJson(map: Map<string, any>): Json;
/**
 * Creates a byte array of JSON serialized map
 * @param map the map to be binary encoded
 * @returns a binary encoded map
 */
declare function mapToU8a(map: Map<string, any>): ByteArray;
/**
 * Creates a byte array with a JSON serialized object
 * @param obj the object to be binary encoded
 * @returns a binary encoded object
 */
declare function objToU8a(obj: object): ByteArray;
/**
 * Creates a map from a byte array with a JSON serialized object
 * @param u8array a binary encoded JSON serialized object
 * @returns a map with the decoded binary data
 */
declare function u8aToMap(u8array: Uint8Array): Map<string, any>;
/**
 * Creates an object from a byte array with a JSON serialized object
 * @param u8array a binary encoded JSON serialized object
 * @returns a plain object with the decoded binary data
 */
declare function u8aToObj(u8array: Uint8Array): SerializableObject;
