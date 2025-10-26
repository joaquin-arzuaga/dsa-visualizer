import type { IList } from "../../types/IList";
import type { Comparator } from "./comparator";
import { Node } from "./node";

export class linkedList<T, K> implements IList<T, K> {

    private head: Node<T, K> | null = null;
    protected _size: number = 0;
    private readonly Comparator?: Comparator<K>;

    constructor(Comparator?: Comparator<K>) {
        this.head = null;
        this.Comparator = Comparator;
    }

    insert(key: K, item: T): boolean {

        const newNode = new Node<T, K>(key, item);
        if (this.head === null) {
            this.head = newNode;
            return true
        }
        let aux = this.head;
        while (aux.next !== null) {
            aux = aux.next;
        }
        aux.next = newNode;
        this._size++;
        return true;
    }

    search(key: K): T | null {
        let aux = this.head;
        if (aux !== null) {
            while (aux !== null) {
                if (aux.key === key) {
                    return aux.item;
                }
                aux = aux.next;
            }
        }
        return null
    }


    eliminate(key: K): boolean {
        if (this.head === null) {
            return false;
        }

        if (this.head.key === key) {
            this.head = this.head.next;
            this._size--;
            return true;
        }

        let aux = this.head;
        while (aux.next !== null && aux.next.key !== key) {
            aux = aux.next;
        }
        if (aux.next !== null) {
            aux.next = aux.next.next;
            this._size--;
            return true;
        }
        return false;
    }
    size(): number {
        return this._size;
    }
    isEmpty(): boolean {
        if (this._size === 0) {
            return true;
        }
        return false
    }
    empty(): void {
        throw new Error("Method not implemented.");
    }
    print(): string {
        throw new Error("Method not implemented.");
    }
}