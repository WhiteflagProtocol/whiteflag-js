'use strict';
/**
 * @module util/arrays
 * @summary Whiteflag JS arrays utility module
 */
export {
    arrayEquals,
    arrayDeepEquals,
    arrayFind,
    arrayIncludes,
    arrayPluck,
    arrayPluckSub
};

/* Package modules */
import { isArray } from './checks.ts';
import { objDeepEquals } from './objects.ts';
import { primitive, SerializableArray } from './types.ts';

/* MODULE FUNCTIONS */
/**
 * Checks if two arrays or iterables contain equal primitive values
 * @param arr1 the first iterable or array-like object
 * @param arr2 the second iterable or array-like object
 * @returns `true` if the arrays and their primitive values are equal, else `false`
 */
function arrayEquals(arr1: ArrayLike<primitive>, arr2: ArrayLike<primitive>): boolean {
    /* Convert iterables into arrays */
    const a1 = Array.from(arr1);
    const a2 = Array.from(arr2);

    /* Compare arrays */
    if (a1.length !== a2.length) return false;
    return a1.every((v,i) => v === a2[i]);
}
/**
 * Deeply compares two serializable arrays for equality
 * @param arr1 the first serializable array
 * @param arr2 the second serializable array
 * @returns `true` if the arrays contain equal objects, else `false`
 */
function arrayDeepEquals(arr1: SerializableArray, arr2: SerializableArray): boolean {
    if (arr1.length !== arr2.length) return false;
    return arr1.every((v,i) => objDeepEquals(v, arr2[i]));
}
/**
 * Gets the first object matching a key-value pair from an array of objects
 * @param arr array of objects
 * @param key object property name
 * @param value the value to match
 * @returns the requested object
 * @throws if first argument is not an array
 */
function arrayFind(arr: object[], key: string, value: any): any {
    if (!isArray(arr)) throw new TypeError('Not an array');
    return arr.find(obj => {
        return (
            !!obj &&
            Object.hasOwn(obj, key) &&
            obj[key as keyof typeof obj] === value
        );
    });
}
/**
 * Checks if an object matching a key-value pair exists in an array of objects
 * @param arr array of objects
 * @param key object property name
 * @param value the value to match
 * @returns `true` if object exists, else `false`
 * @throws if first argument is not an array
 */
function arrayIncludes(arr: object[], key: string, value: any): boolean {
    if (!isArray(arr)) throw new TypeError('Not an array');
    return arr.some(obj => {
        return (
            !!obj &&
            Object.hasOwn(obj, key) &&
            obj[key as keyof typeof obj] === value
        );
    });
}
/**
 * Gets the values of single property from an array of objects
 * @param arr array of objects
 * @param key object property name
 * @returns an array with the values of the objects' property
 * @throws if first argument is not an array
 */
function arrayPluck(arr: object[], key: string): any[] {
    if (!isArray(arr)) throw new TypeError('Not an array');
    return arr.map(obj => {
        if (!!obj && Object.hasOwn(obj, key)) {
            return obj[key as keyof typeof obj];
        }
    }).filter(element => element !== undefined);
}
/**
 * Gets the values of single subobject property from an array of objects
 * @param arr array of objects
 * @param key object property name
 * @param subkey subobject property name
 * @returns an array with the values of the objects' subproperty
 * @throws if first argument is not an array
 */
function arrayPluckSub(arr: object[], key: string, subkey: string): any[] {
    if (!isArray(arr)) throw new TypeError('Not an array');
    return arr.map(obj => {
        if (!!obj && Object.hasOwn(obj, key)) {
            return obj[key as keyof typeof obj][subkey];
        }
    }).filter(element => element !== undefined);
}
