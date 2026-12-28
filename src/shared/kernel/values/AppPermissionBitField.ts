import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export type AppBitFieldResolvable<
  Flags = keyof (typeof AppPermissionBitField)["Flags"],
> =
  | bigint
  | bigint[]
  | Flags
  | Flags[]
  | AppPermissionBitField
  | AppPermissionBitField[];

export type AppPermissionString = keyof typeof AppPermissionBitField.Flags;

export class AppPermissionBitField {
  static readonly Flags = {
    Administrator: 1n << 0n,
    ManageGroups: 1n << 1n,
    AddCringe: 1n << 2n,
    ManageCringe: 1n << 3n,
    ConfigureCringe: 1n << 16n,
    ManageCounting: 1n << 4n,
    ManageCountingBlacklist: 1n << 5n,
    ConfigureCalendar: 1n << 6n,
    AddToCalendar: 1n << 7n,
    RemoveFromCalendar: 1n << 8n,
    ViewCalendar: 1n << 9n,
    ManageWordSnake: 1n << 10n,
    ManageStickerFilter: 1n << 11n,
    BypassStickerFilter: 1n << 12n,
    ViewBanCount: 1n << 13n,
    ManageWelcome: 1n << 14n,
    ManageReminders: 1n << 15n,
    ConfigureVoiceChannels: 1n << 17n,
    ManageVoiceChannels: 1n << 18n,
    BypassVoiceModeration: 1n << 19n,
    ManageLanguage: 1n << 20n,
  } as const;
  static readonly All = Object.values(this.Flags).reduce(
    (all, p) => all | p,
    0n,
  );
  static readonly DefaultBit = BigInt(0);

  private constructor(public value: bigint) {}

  static create(
    value: AppBitFieldResolvable,
  ): ResultType<AppPermissionBitField, AppError> {
    const resolvedBit = AppPermissionBitField.resolve(value);

    return okRes(new AppPermissionBitField(resolvedBit));
  }

  static unsafe(value: bigint): AppPermissionBitField {
    return new AppPermissionBitField(value);
  }

  static resolve(bit: AppBitFieldResolvable): bigint {
    const { DefaultBit, Flags } = AppPermissionBitField;

    if (typeof bit === "bigint") return bit;
    if (bit instanceof AppPermissionBitField) return bit.value;
    if (Array.isArray(bit)) {
      return bit
        .map((bit_: AppBitFieldResolvable) =>
          AppPermissionBitField.resolve(bit_),
        )
        .reduce((prev, bit_) => prev | bit_, DefaultBit);
    }

    if (typeof bit === "string") {
      if (Object.hasOwn(Flags, bit)) return Flags[bit];
      if (/^\d+$/.test(bit)) return BigInt(bit);
    }

    throw AppError.internal("Unresolvable bit");
  }

  public has(bit: AppBitFieldResolvable, checkAdmin: boolean = true): boolean {
    const resolvedBit = AppPermissionBitField.resolve(bit);
    return (
      (checkAdmin &&
        this.has(AppPermissionBitField.Flags.Administrator, false)) ||
      (this.value & resolvedBit) === resolvedBit
    );
  }

  /** Whether the other one gives all of this access, and more. */
  public isLowerThan(other: AppPermissionBitField): boolean {
    return other.has(this) && !this.has(other);
  }

  public toArray(): AppPermissionString[] {
    return (
      Object.keys(AppPermissionBitField.Flags) as AppPermissionString[]
    ).filter((flag) => this.has(AppPermissionBitField.Flags[flag], false));
  }

  public add(bits: AppBitFieldResolvable): this {
    const resolvedBit = AppPermissionBitField.resolve(bits);
    this.value = this.value | resolvedBit;
    return this;
  }

  public remove(bits: AppBitFieldResolvable): this {
    const resolvedBit = AppPermissionBitField.resolve(bits);
    this.value = this.value & ~resolvedBit;
    return this;
  }
}
