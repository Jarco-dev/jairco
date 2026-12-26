import { inject, injectable } from "inversify";
import type { IdGenerator } from "@/shared/application/interfaces/IdGenerator.ts";
import type { KeyValueStore } from "@/shared/application/interfaces/KeyValueStore.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import type {
  State,
  StateDefinition,
} from "@/shared/application/interfaces/State.ts";
import { StateLookups } from "@/shared/application/metrics/StateMetrics.ts";
import { AppError, AppErrorCodes } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

@injectable()
export class StateService {
  constructor(
    @inject(SharedDiTypes.KeyValueStore) private store: KeyValueStore,
    @inject(SharedDiTypes.IdGenerator) private ids: IdGenerator,
    @inject(SharedDiTypes.Logger) private logger: Logger,
    @inject(SharedDiTypes.Metrics) private metrics: Metrics,
  ) {}

  async set<TData>(
    definition: StateDefinition<TData>,
    data: TData,
    id: string = this.ids.generate(),
  ): Promise<ResultType<State<TData>, AppError>> {
    const saved = await this.store.set(
      this.getKey(definition, id),
      JSON.stringify(data),
      definition.ttlSeconds,
    );
    if (saved.isErr()) return errRes(saved.error);

    return okRes({ id, data });
  }

  async get<TData>(
    definition: StateDefinition<TData>,
    id: string | undefined,
  ): Promise<ResultType<State<TData>, AppError>> {
    const state = await this.read(definition, id);
    const isMiss = state.isErr() && state.error.code === AppErrorCodes.Expired;
    if (state.isOk() || isMiss)
      this.metrics.increment(StateLookups, {
        state: definition.name,
        result: isMiss ? "miss" : "hit",
      });
    return state;
  }

  private async read<TData>(
    definition: StateDefinition<TData>,
    id: string | undefined,
  ): Promise<ResultType<State<TData>, AppError>> {
    if (!id) return errRes(this.expired(definition, id));

    const stored = await this.store.get(this.getKey(definition, id));
    if (stored.isErr()) return errRes(stored.error);
    if (stored.value === null) return errRes(this.expired(definition, id));

    const parsed = definition.schema.safeParse(this.parseJson(stored.value));
    if (!parsed.success) {
      this.logger.warn("[StateService] Stored state doesn't match its schema", {
        name: definition.name,
        id,
        error: parsed.error,
      });
      return errRes(this.expired(definition, id));
    }

    return okRes({ id, data: parsed.data });
  }

  async update<TData>(
    definition: StateDefinition<TData>,
    state: State<TData>,
    data: TData,
  ): Promise<ResultType<State<TData>, AppError>> {
    const replaced = await this.store.replace(
      this.getKey(definition, state.id),
      JSON.stringify(data),
      definition.ttlSeconds,
    );
    if (replaced.isErr()) return errRes(replaced.error);
    if (!replaced.value) return errRes(this.expired(definition, state.id));

    return okRes({ id: state.id, data });
  }

  /** Ends the state. Succeeds for only one caller, so do access checks first. */
  async consume<TData>(
    definition: StateDefinition<TData>,
    state: State<TData>,
  ): Promise<ResultType<void, AppError>> {
    const deleted = await this.store.delete(this.getKey(definition, state.id));
    if (deleted.isErr()) return errRes(deleted.error);
    if (!deleted.value) return errRes(this.expired(definition, state.id));

    return okRes(undefined);
  }

  private getKey(definition: StateDefinition<unknown>, id: string): string {
    return `state:${definition.name}:${id}`;
  }

  private expired(
    definition: StateDefinition<unknown>,
    id: string | undefined,
  ): AppError {
    return AppError.expired("State is missing or expired", {
      name: definition.name,
      id,
    });
  }

  private parseJson(value: string): unknown {
    try {
      return JSON.parse(value);
    } catch {
      return undefined;
    }
  }
}
