export interface INode<T, K> {
  key: K;
  item: T;
  next: INode<T, K> | null;
}