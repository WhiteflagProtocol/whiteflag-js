/**
 * @module main/events
 * @summary Whiteflag JS main events module
 */
export { WfEvent, WfEventType, WfEvents, WfEventEmitter, WfEventListener, WfEventData, WfEventDataType };
import { EventEmitter } from 'node:events';
import { Blockchain, TransactionData, LogLevel } from '@whiteflagprotocol/common';
import { WfAccount, WfParticipant } from '@whiteflagprotocol/core';
import { WfState } from './state.ts';
import { WfBlockListener } from './blockchain.ts';
import { WfMessage } from './message.ts';
import { WfProtocol } from './protocol.ts';
import { WfNetwork } from './network.ts';
/** Function that listens to Whiteflag events */
type WfEventListener = (data: WfEventData) => void;
/** All data types that can be emitted with a Whiteflag event */
type WfEventData = WfEventDataType<any>;
/** Type of the data passed by specific Whiteflag event, i.e. the type of the first parameter */
type WfEventDataType<Event extends keyof WfEvents> = Record<keyof WfEvents, any[]>[Event][0];
/**
 * Whiteflag event types
 */
declare enum WfEventType {
    /** Events related to the Whiteflag state */
    STATE = "state",
    /** Events related to the Whiteflag blockchain network */
    NETWORK = "network",
    /** Events related to the Whiteflag protocol */
    PROTOCOL = "protocol",
    /** Events related to Whiteflag messages */
    MESSAGE = "message",
    /** Events related to a blockchain */
    BLOCKCHAIN = "blockchain",
    /** Events related to a blockchain block */
    BLOCK = "block",
    /** Events related to a blockchain transaction */
    TRANSACTION = "transaction",
    /** Events related to a blockchain account */
    ACCOUNT = "account",
    /** Events related to a Whiteflag participant */
    PARTICIPANT = "participant",
    /** Events realted to an error */
    ERROR = "error"
}
/**
 * Whiteflag event definitions
 */
declare enum WfEvent {
    /** Emitted when the Whiteflag state
     *  has been initialized */
    STATE_INITIALIZED = "state:initialized",
    /** Emitted when the Whiteflag blockchain network layer
     *  has been initialized */
    NETWORK_INITIALIZED = "network:initialized",
    /** Emitted when the Whiteflag protocol
     *  has been initialized */
    PROTOCOL_INITIALIZED = "protocol:initialized",
    /** Emitted when a message has been received,
     *  but not yet decrypted, decoded and verified*/
    MESSAGE_RECEIVED = "message:received",
    /** Emitted when a message has been verified,
     *  i.e. the decoded message is syntactically correct */
    MESSAGE_DECODED = "message:decoded",
    /** Emitted when a received message has been validated,
     *  i.e. the decoded message complies with the protocol */
    MESSAGE_VALIDATED = "message:validated",
    /** Emitted when a message has been submitted for transmission,
     *  requiring compliance checks and encoding */
    MESSAGE_SUBMITTED = "message:submitted",
    /** Emitted when a message has been prepared for transmission,
     *  i.e. it ccomplies with the protocol and is encoded */
    MESSAGE_ENCODED = "message:encoded",
    /** Emitted when a message has been transmitted,
     *  i.e. it has been embedded in a blockchain transaction */
    MESSAGE_TRANSMITTED = "message:transmitted",
    /** Emitted when a blockchain has been initialized, i.e. the
     *  blockchain instance has been created with the proper paramters */
    BLOCKCHAIN_INITIALIZED = "blockchain:initialized",
    /** Emitted when a blockchain is connected, i.e. the
     *  blockchain object made a connection with a node */
    BLOCKCHAIN_CONNECTED = "blockchain:connected",
    /** Emitted when a blockchain is disconnected, i.e. the
     *  blockchain object broke the connection with a node */
    BLOCKCHAIN_DISCONNECTED = "blockchain:disconnected",
    /** Emitted when the block listener is started,
     *  i.e. when started listening for messages in blocks */
    BLOCKCHAIN_LISTENING = "blockchain:listening",
    /** Emitted when the block listener is paused,
     *  i.e. not listening for messages in blocks */
    BLOCKCHAIN_PAUSED = "blockchain:paused",
    /** Emitted when one or more transaction have been found, e.g.
     *  when the blockchain is queried or a block has been discovered */
    BLOCK_DISCOVERED = "block:discovered",
    /** Emitted when a transaction has been submitted to the blcockhain
     *  and is pending to be included in a block */
    TRANSACTION_PENDING = "transaction:pending",
    /** Emitted when a transaction is included in a block
     *  but is not yet confirmed */
    TRANSACTION_INCLUDED = "transaction:included",
    /** Emitted when a transaction is in a block
     *  that is at a specified block depth */
    TRANSACTION_CONFIRMED = "transaction:confirmed",
    /** Emitted when a new account has been created,
     *  i.e. an own account account with possession of the private key */
    ACCOUNT_CREATED = "account:created",
    /** Emitted when a new account has been discovered,
     *  i.e. an account used by someone else to send WHitedlag messages */
    ACCOUNT_DISCOVERED = "account:discovered",
    /** Emitted when a new account has been validated,
     *  i.e. at least one authentiction message has been validated */
    ACCOUNT_VALIDATED = "account:validated",
    /** Emitted when a new originatar has been discovered, i.e. a new account
     *  is validated that does not blong to an existing origintaor */
    PARTICIPANT_DISCOVERED = "participant:discovered",
    /** Emitted when an originatar has been authenticated,
     *  i.e. the origintaor has at least one valid account */
    PARTICIPANT_AUTHENTICATED = "participant:authenticated",
    /** Emitted when an arror has occured */
    ERROR = "error"
}
/**
 * Whiteflag events and associated data
 */
interface WfEvents {
    [WfEvent.STATE_INITIALIZED]: [state: WfState];
    [WfEvent.NETWORK_INITIALIZED]: [network: WfNetwork];
    [WfEvent.PROTOCOL_INITIALIZED]: [protocol: WfProtocol];
    [WfEvent.MESSAGE_RECEIVED]: [message: WfMessage];
    [WfEvent.MESSAGE_DECODED]: [message: WfMessage];
    [WfEvent.MESSAGE_VALIDATED]: [message: WfMessage];
    [WfEvent.MESSAGE_SUBMITTED]: [message: WfMessage];
    [WfEvent.MESSAGE_ENCODED]: [message: WfMessage];
    [WfEvent.MESSAGE_TRANSMITTED]: [message: WfMessage];
    [WfEvent.BLOCKCHAIN_INITIALIZED]: [blockchain: Blockchain];
    [WfEvent.BLOCKCHAIN_CONNECTED]: [blockchain: Blockchain];
    [WfEvent.BLOCKCHAIN_DISCONNECTED]: [blockchain: Blockchain];
    [WfEvent.BLOCKCHAIN_LISTENING]: [listener: WfBlockListener];
    [WfEvent.BLOCKCHAIN_PAUSED]: [listener: WfBlockListener];
    [WfEvent.BLOCK_DISCOVERED]: [transactions: TransactionData[]];
    [WfEvent.TRANSACTION_PENDING]: [transaction: TransactionData];
    [WfEvent.TRANSACTION_INCLUDED]: [transaction: TransactionData];
    [WfEvent.TRANSACTION_CONFIRMED]: [transaction: TransactionData];
    [WfEvent.ACCOUNT_CREATED]: [account: WfAccount];
    [WfEvent.ACCOUNT_DISCOVERED]: [account: WfAccount];
    [WfEvent.ACCOUNT_VALIDATED]: [account: WfAccount];
    [WfEvent.PARTICIPANT_DISCOVERED]: [participant: WfParticipant];
    [WfEvent.PARTICIPANT_AUTHENTICATED]: [participant: WfParticipant];
    [WfEvent.ERROR]: [err: Error];
}
/**
 * The Whiteflag event emitter
 * @extends EventEmitter
 * @remarks This singleton class defines the event emitter for Whiteflag
 * protocol events, such as a received message, a discovered or authenticated
 * participant, etc. This allows different parts of a Whiteflag application to
 * notify and transfer data to other parts.
 */
declare class WfEventEmitter extends EventEmitter<WfEvents> {
    #private;
    /**
     * Constructs the Whiteflag event emitter
     * @param sit the singleton instantiation token
     */
    private constructor();
    /**
     * Gets the Whiteflag event emitter
     * @returns the Whiteflag event emitter singular instance
     */
    static getInstance(): WfEventEmitter;
    /**
     * Adds a listener to all Whiteflag events
     * @param listener the callback function to be called upon all events
     * @returns this Whiteflag event emitter, for chaining functions
     */
    onAllEvents(listener: WfEventListener): this;
    /**
     * Removes a listener from all Whiteflag events
     * @param listener the callback function to be removed from all events
     * @returns this Whiteflag event emitter, for chaining functions
     */
    offAllEvents(listener: WfEventListener): this;
    /**
     * Activates the logging of protocol events
     * @param level the highest level of the generated logs, default is `INFO`
     * @returns this Whiteflag event emitter, for chaining functions
     * @remarks The logging level determines the highest level at which the
     * logs are generated, not which events are logged. If set at `INFO` it
     * means that the logs will be at `INFO`, `DEBUG` and `TRACE`, depending
     * on the event. If set to the lowest level `TRACE`, all logs will be at
     * level `TRACE`. It does not affect the level at which logs are kept, as
     * that is determined by the logger. Once logging of events is activated,
     * it cannot be deactivated, but the log level can still be changed.
     */
    logEvents(level?: LogLevel): this;
}
