'use strict';
/**
 * @module util/encoding
 * @summary Whiteflag JS common encoding and data conversion tests
 */

/* Test framework */
import { describe as testCase, it as assertion } from 'mocha';
import { strictEqual, deepEqual } from 'node:assert';

/* Functions to test */
import {
    objContains,
    objDeepEquals,
    objDeepClone,
    objDeepCopy,
    isBase64u,
    objToB64u,
    objToJson,
    objToMap,
    objToU8a,
    b64uToObj,
    jsonToObj,
    mapToObj,
    u8aToObj,
    mapToJson
} from '@whiteflagprotocol/util';

/* Test data */
import testVector from './data/tv-121-objects.json' with { type: 'json' };

/* TEST SCRIPT */
testCase('Test Case 121: Util objects module', function() {
    testCase('Comparison of objects', function() {
        assertion(' 1. should correctly determine deep copy of an object is deeply equal', function(done) {
            const obj1 = testVector['1'].object;
            const obj2 = objDeepCopy(testVector['1'].object);
            strictEqual(objDeepEquals(obj1, obj2), true);
            return done();
        });
        assertion(' 2. should correctly determine deep clone of an object is deeply equal', function(done) {
            const obj1 = testVector['2'].object;
            const obj2 = objDeepClone(testVector['2'].object);
            strictEqual(objDeepEquals(obj1, obj2), true);
            return done();
        });
        assertion(' 3a. should correctly determine empty objects are deeply equal', function(done) {
            strictEqual(objDeepEquals({}, {}), true);
            return done();
        });
        assertion(' 3b. should correctly determine objects are not deeply equal', function(done) {
            const obj1 = testVector['1'].object;
            const obj2 = testVector['2'].object;
            strictEqual(objDeepEquals(obj1, obj2), false);
            return done();
        });
        assertion(' 4a. should correctly determine object contains a subset', function(done) {
            const obj = testVector['2'].object;
            const sub = testVector['2'].subset;
            strictEqual(objContains(obj, sub), true);
            return done();
        });
        assertion(' 4b. should correctly determine object does not contain a subset', function(done) {
            const obj = testVector['1'].object;
            const sub = testVector['2'].subset;
            strictEqual(objContains(obj, sub), false);
            return done();
        });
        assertion(' 4c. should correctly determine object always contains an empty subset', function(done) {
            const obj = testVector['1'].object;
            const sub = {};
            strictEqual(objContains(obj, sub), true);
            return done();
        });
    });
    testCase('JSON object encoding', function() {
        const obj = { prop1: 'string', prop2: { key: 'value'}, prop3: [ "one", "two" ] };
        assertion(' 1. should correctly convert random object to JSON and back', function(done) {
            const json = objToJson(obj);
            deepEqual(obj, jsonToObj(json));
            return done();
        });
        assertion(' 2a. should correctly convert random object to base64url and back', function(done) {
            const str = objToB64u(obj);
            strictEqual(isBase64u(str), true);
            deepEqual(obj, b64uToObj(str));
            return done();
        });
        assertion(' 2b. should correctly convert random object to byte array and back', function(done) {
            const bin = objToU8a(obj);
            deepEqual(obj, u8aToObj(bin));
            return done();
        });
        assertion(' 3. should correctly convert random object to map and back', function(done) {
            const map = objToMap(obj);
            deepEqual(obj, mapToObj(map));
            strictEqual(objToJson(obj), mapToJson(map));
            return done();
        });
        assertion(' 4. should correctly convert RFC 7515 Annex A.1.2 header example to base64url', function(done) {
            const header = testVector['0'].object.plain.protected;
            const encoded = testVector['0'].object.base64url;
            deepEqual(objToB64u(header), encoded);
            return done();
        });
    });  
});
