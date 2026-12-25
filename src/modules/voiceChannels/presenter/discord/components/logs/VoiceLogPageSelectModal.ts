import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { VoiceLogPanelData } from "@/modules/voiceChannels/presenter/discord/states/VoiceLogPanelState.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { PageSelectModal } from "@/shared/presenter/discord/components/PageSelectModal.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class VoiceLogPageSelectModal extends PageSelectModal<VoiceLogPanelData> {
  static readonly NAME = "voiceLogPageSelectModal";
  readonly name = VoiceLogPageSelectModal.NAME;

  constructor(
    @inject(DiTypes.voiceChannels.VoiceLogPanel)
    protected readonly panel: Panel<VoiceLogPanelData>,
    @inject(DiTypes.shared.Translator)
    protected readonly translator: Translator,
  ) {
    super();
  }

  /** Only the user who opened the panel can use it, the panel checks that. */
  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.DefaultBit;
  }

  protected getChanges(page: number): Partial<VoiceLogPanelData> {
    return { page };
  }
}
