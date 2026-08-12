'use strict';
export { arrayEquals, arrayDeepEquals, arrayFind, arrayIncludes, arrayPluck, arrayPluckSub };
import { isArray } from "./checks.js";
import { objDeepEquals } from "./objects.js";
function arrayEquals(arr1, arr2) {
    const a1 = Array.from(arr1);
    const a2 = Array.from(arr2);
    if (a1.length !== a2.length)
        return false;
    return a1.every((v, i) => v === a2[i]);
}
function arrayDeepEquals(arr1, arr2) {
    if (arr1.length !== arr2.length)
        return false;
    return arr1.every((v, i) => objDeepEquals(v, arr2[i]));
}
function arrayFind(arr, key, value) {
    if (!isArray(arr))
        throw new TypeError('Not an array');
    return arr.find(obj => {
        return (!!obj &&
            Object.hasOwn(obj, key) &&
            obj[key] === value);
    });
}
function arrayIncludes(arr, key, value) {
    if (!isArray(arr))
        throw new TypeError('Not an array');
    return arr.some(obj => {
        return (!!obj &&
            Object.hasOwn(obj, key) &&
            obj[key] === value);
    });
}
function arrayPluck(arr, key) {
    if (!isArray(arr))
        throw new TypeError('Not an array');
    return arr.map(obj => {
        if (!!obj && Object.hasOwn(obj, key)) {
            return obj[key];
        }
    }).filter(element => element !== undefined);
}
function arrayPluckSub(arr, key, subkey) {
    if (!isArray(arr))
        throw new TypeError('Not an array');
    return arr.map(obj => {
        if (!!obj && Object.hasOwn(obj, key)) {
            return obj[key][subkey];
        }
    }).filter(element => element !== undefined);
}
