'use strict';
export { Failed, Timeout, FunctionChain, ignore, delay, ready, retryPromise, timeoutPromise, readStream };
const DEFAULT_RETRIES = 2;
const DEFAULT_INTERVAL = 50;
const DEFAULT_TIMEOUT = 1000;
class Failed extends AggregateError {
    #retries;
    constructor(message, errors, retries) {
        super(errors, message);
        this.name = this.constructor.name;
        this.#retries = retries;
    }
    get retries() {
        return +this.#retries;
    }
}
class Timeout extends Error {
    constructor(message) {
        super(message);
        this.name = this.constructor.name;
    }
}
class FunctionChain {
    #functions = new Set();
    static create() {
        return new this();
    }
    get size() {
        return +this.#functions.size;
    }
    add(fn) {
        this.#functions.add(fn);
        return this;
    }
    includes(fn) {
        return this.#functions.has(fn);
    }
    remove(fn) {
        this.#functions.delete(fn);
        return this;
    }
    async execute(data, args = []) {
        let result = data;
        for (const fn of this.#functions) {
            const output = await fn(result, ...args);
            if (output === undefined)
                return;
            result = output;
        }
        return result;
    }
}
function ignore(...args) { return; }
async function delay(timeout = DEFAULT_TIMEOUT) {
    return new Promise((resolve) => {
        setTimeout(resolve, timeout);
    });
}
async function ready(obj, msg, timeout = DEFAULT_TIMEOUT, interval = DEFAULT_INTERVAL) {
    const timestamp = Date.now();
    while (!obj) {
        if (Date.now() - timestamp > timeout) {
            throw new Timeout(msg || 'Timeout waiting for object');
        }
        await delay(interval);
    }
}
async function retryPromise(promise, retries = DEFAULT_RETRIES, delaytime = DEFAULT_TIMEOUT, listener, counter, errors) {
    counter ??= retries;
    errors ??= [];
    return new Promise((resolve, reject) => {
        promise
            .then((...args) => { return resolve(...args); })
            .catch((err) => {
            errors.push(err);
            if (listener)
                listener(err);
            if (counter > 0) {
                return delay(delaytime)
                    .then(retryPromise.bind(null, promise, retries, delaytime, listener, (counter - 1), errors))
                    .then(resolve)
                    .catch(reject);
            }
            return reject(new Failed(`Failed after ${retries} retries`, errors, retries));
        });
    });
}
async function timeoutPromise(promise, timeout = DEFAULT_TIMEOUT) {
    return new Promise((resolve, reject) => {
        promise
            .then((data) => { return resolve(data); })
            .catch((err) => { return reject(err); });
        setTimeout(() => {
            return reject(new Timeout(`Timeout after ${timeout} ms`));
        }, timeout);
    });
}
async function readStream(stream, consumer, counter = 0, ...args) {
    for await (const data of stream) {
        await consumer(data, ...args);
        counter++;
    }
    return +counter;
}
