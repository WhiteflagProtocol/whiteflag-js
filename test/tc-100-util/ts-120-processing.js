'use strict';
/**
 * @module util/processing
 * @summary Whiteflag JS processing tests
 */

/* Test framework */
import { describe as testCase, it as assertion } from 'mocha';
import { strictEqual } from 'node:assert';

/* Functions to test */
import { FunctionChain } from '@whiteflagprotocol/util';

/* Functions required for test */
function plusTen(n) { return n + 10; }

/* TEST SCRIPT */
testCase('Test Case 120: Util processing module', function() {
    testCase('Function chaining', function() {
        let chain;
        assertion(' 1. should correctly create processing chain', async function() {
            chain = new FunctionChain();
            strictEqual(await chain.execute(1), 1);
        });
        assertion(' 2a. should correctly add functions to processing chain', function(done) {
            chain.add(v => v + 1).add(v => v * v);
            strictEqual(chain.size, 2);
            return done();
        });
        assertion(' 2b. should correctly execute processing chain', async function() {
            strictEqual(await chain.execute(2), 9);
        });
        assertion(' 3a. should correctly add named function to processing chain', async function() {
            chain.add(plusTen);
            strictEqual(chain.size, 3);
            strictEqual(chain.includes(plusTen), true);
            strictEqual(await chain.execute(3), 26);
        });
        assertion(' 3b. should correctly remove named function from processing chain', async function() {
            chain.remove(plusTen);
            strictEqual(chain.size, 2);
            strictEqual(chain.includes(plusTen), false);
            strictEqual(await chain.execute(1), 4);
        });
    });
});
