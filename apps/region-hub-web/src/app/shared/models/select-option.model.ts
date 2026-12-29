export type SelectValue = string | number | null;

export interface SelectOption<T extends SelectValue> {
  value: T;
  label: string;
}
