export interface TableColumn<K extends string> {
  key: K;
  label: string;
  align?: "end";
  headerClasses?: string;
  cellClasses?: string;
}

export interface TableCellContext<T> {
  $implicit: T;
}
