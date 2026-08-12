/**
 * @module util/data
 * @summary Whiteflag JS data structures utility module
 */
export { DataItem, DataId, DataCollection, CollectionData };
import { Base64, Json, SerializableObject } from './types.ts';
/** A unique value to identify a data item */
type DataId = string;
/** The data collection object structure */
type CollectionData = {
    [key: DataId]: SerializableObject;
};
/**
 * A generic data item
 * @template D the serializable data structure of this data item
 * @remarks This is a generic class to derive child classes from
 * for specific data items.
 */
declare class DataItem<D extends SerializableObject> {
    #private;
    /**
     * Constructs a new data item
     * @param data the data to store with the data item
     * @param id a unique identifier for the data item; automatically generated if not specified
     * @param ddat a direct data acces stoken for access to the private data property
     */
    constructor(data: D, id?: DataId, ddat?: symbol);
    /**
     * The unique data item identifier
     */
    get id(): DataId;
    /**
     * Returns (the reference to) the private data property
     * @private
     * @param ddat the direct data access token
     * @returns the private data property, passed by reference
     */
    protected getDataReference(ddat: Symbol): D | void;
    /**
     * Creates a data item from a base64 encoded JSON serialized object
     * @param data a base64 encoded JSON serialized object
     * @param id a unique identifier for the data item; automatically generated if not specified
     * @returns a new data item
     */
    static deserialize(data: Base64, id: DataId): DataItem<SerializableObject>;
    /**
     * Creates a data item from a JSON serialized object
     * @param data the JSON serialized object
     * @param id a unique identifier for the data item; automatically generated if not specified
     * @returns a new data item
     */
    static fromJson(data: Json, id?: DataId): DataItem<SerializableObject>;
    /**
     * Creates a data item from a plain JavaScript object
     * @param data a plain JavaScript object
     * @param id a unique identifier for the data item; automatically generated if not specified
     * @returns a new data item
     */
    static fromObject(data: SerializableObject, id?: DataId): DataItem<SerializableObject>;
    /**
     * Gives the unique data item identifier
     * @returns the data item identifier
     */
    getId(): DataId;
    /**
     * Converts the data item into a base64 encoded JSON serialized object
     * @returns a base64 encoded data item
     */
    serialize(): Base64;
    /**
     * Converts the data item to a JSON serialized object
     * @returns a JSON serialized data item
     */
    toJson(): Json;
    /**
     * Converts the data item into a plain JavaScript object
     * @returns a plain JavaScript object data item
     */
    toObject(): D;
    /**
     * Checks if a data property exists in the data item
     * @param key the key of the data property in the data item's structure
     * @returns `true` if the property exists, else `false`
     */
    has(key: string): boolean;
    /**
     * Tests if data item matches the query
     * @param query a query with none, one or more properties and values of the data item's data structure
     * @returns `true` if the data item matches the query, else false
     * @todo Test data item match function
     */
    match(query: SerializableObject): boolean;
}
/**
 * A collection of data items of the same class
 * @template I the data item class stored in this collection
 * @remarks This is a generic class to derive child classes from
 * for specific collections.
 * @todo Add data item query functions
 */
declare class DataCollection<I extends DataItem<SerializableObject>> {
    #private;
    /**
     * Constructs a new data collection
     * @param collection a new or existing map with a data collection
     */
    constructor(collection: Map<DataId, I>);
    /**
     * The size of the data collection
     */
    get size(): number;
    /**
     * Creates a data collection from a JSON serialized object
     * @returns a new data collection
     */
    static create(): DataCollection<DataItem<SerializableObject>>;
    /**
     * Creates a data collection from a JSON serialization with base64 encoded data items
     * @param collection a JSON data collection with base64 encoded data items
     * @returns a new data collection
     */
    static deserialize(collection: Json): DataCollection<DataItem<SerializableObject>>;
    /**
     * Creates a data collection from a JSON serialized object
     * @param collection a JSON serialized data collection
     * @returns a new data collection
     */
    static fromJson(collection: Json): DataCollection<DataItem<SerializableObject>>;
    /**
     * Creates a data collection from an object with data items
     * @param collection a plain JavaScript object data collection
     * @returns a new data collection
     */
    static fromObject(collection: CollectionData): DataCollection<DataItem<SerializableObject>>;
    /**
     * Converts the data collection into a JSON object with base64 encoded data items
     * @returns a JSON object with base64 encoded data items
     */
    serialize(): Json;
    /**
     * Converts the data collection to a JSON serialized object
     * @returns a JSON serialized data collection
     */
    toJson(): Json;
    /**
     * Returns the data collection as a plain JavaScript object
     * @returns a plain JavaScript object
     */
    toObject(): CollectionData;
    /**
     * Gets an iterable with all data item identifiers
     * @returns a map iterator with all identifier values
     */
    ids(): MapIterator<DataId>;
    /**
     * Gets an iterable with all data items
     * @returns a map iterator with all data items
     */
    items(): MapIterator<I>;
    /**
     * Checks if a data item exists in the collection
     * @param id the identifier of the data item
     * @returns `true` if the data item exists, else `false`
     */
    exists(id: DataId): boolean;
    /**
     * Upserts a data item in the collection
     * @param item the data item
     * @returns the data item identifier
     * @remarks If a data item with the same id already exists, the data item will be updated.
     */
    upsert(item: I): DataId;
    /**
     * Gets a data item from the collection
     * @param id the identifier of the data item
     * @returns the data item, or `null` if not found
     */
    retrieve(id: DataId): I | null;
    /**
     * Removes a data item from the collection
     * @param id the identifier of the data item to remove
     * @returns `true` if succeeded, else `false`
     */
    remove(id: DataId): boolean;
    /**
     * Queries the collection and returns the matching data items
     * @param query
     * @returns an array with the matching data items
     * @todo Review and test the function
     */
    query(query: SerializableObject): Array<I>;
}
