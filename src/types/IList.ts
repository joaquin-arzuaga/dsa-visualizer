
export interface IList<T, K> {

    insert(key: K, item: T): boolean;

    search(key: K): T | null;

    eliminate(key: K): boolean;

    size(): number;

    isEmpty(): boolean;

    empty(): void;

    print(): string;
}