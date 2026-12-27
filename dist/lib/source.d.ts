export interface Source<Value> {
    read: () => Value;
    /** Told of each change. Returns what ends it. */
    subscribe: (told: () => void) => () => void;
}
export declare function createSource<Value>(first: Value): Source<Value> & {
    set: (value: Value) => void;
};
/** *source* told at most once every *wait* ms: as it begins and as it ends (`null`) at once, any other once that has passed. */
export declare function slowed<Value>(source: Source<Value | null>, wait: number): Source<Value | null>;
