export interface StateSchema<TData> {
  safeParse(
    value: unknown,
  ): { success: true; data: TData } | { success: false; error: unknown };
}

export interface StateDefinition<TData> {
  name: string;
  schema: StateSchema<TData>;
  ttlSeconds: number;
}

export interface State<TData> {
  id: string;
  data: TData;
}

export const defineState = <TData>(
  definition: StateDefinition<TData>,
): StateDefinition<TData> => definition;
