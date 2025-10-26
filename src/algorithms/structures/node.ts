import type { INode } from "../../types/INode";

export class Node<T, K> implements INode<T, K> {
  public readonly key: K;
  public item: T;
  public next: Node<T, K> | null = null;

  constructor(key: K, item: T) {
    this.key = key;
    this.item = item;
  }
}