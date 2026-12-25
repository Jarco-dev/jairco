import { ContainerModule } from "inversify";
import type { GroupRepository } from "@/modules/groups/application/interfaces/GroupRepository.ts";
import type { RoleRepository } from "@/modules/groups/application/interfaces/RoleRepository.ts";
import { CreateGroupUseCase } from "@/modules/groups/application/usecases/CreateGroupUseCase.ts";
import { DeleteGroupUseCase } from "@/modules/groups/application/usecases/DeleteGroupUseCase.ts";
import { GetGroupActorUseCase } from "@/modules/groups/application/usecases/GetGroupActorUseCase.ts";
import { GetGroupsUseCase } from "@/modules/groups/application/usecases/GetGroupsUseCase.ts";
import { GetGroupUseCase } from "@/modules/groups/application/usecases/GetGroupUseCase.ts";
import { GetMemberPermissionsUseCase } from "@/modules/groups/application/usecases/GetMemberPermissionsUseCase.ts";
import { RemoveMemberFromGroupsUseCase } from "@/modules/groups/application/usecases/RemoveMemberFromGroupsUseCase.ts";
import { UpdateGroupUseCase } from "@/modules/groups/application/usecases/UpdateGroupUseCase.ts";
import { GroupDiTypes } from "@/modules/groups/GroupDiTypes.ts";
import { PrismaGroupRepository } from "@/modules/groups/infrastructure/repositories/PrismaGroupRepository.ts";
import { PrismaRoleRepository } from "@/modules/groups/infrastructure/repositories/PrismaRoleRepository.ts";
import { GroupMemberRemoveEvent } from "@/modules/groups/presenter/discord/events/GroupMemberRemoveEvent.ts";
import { DiscordDiTypes } from "@/shared/presenter/discord/DiscordDiTypes.ts";

export const GroupModule = new ContainerModule(({ bind }) => {
  // Repositories
  bind<GroupRepository>(GroupDiTypes.GroupRepository).to(PrismaGroupRepository);
  bind<RoleRepository>(GroupDiTypes.RoleRepository).to(PrismaRoleRepository);

  // Use cases
  bind(GetMemberPermissionsUseCase).toSelf();
  bind(GetGroupsUseCase).toSelf();
  bind(GetGroupActorUseCase).toSelf();
  bind(GetGroupUseCase).toSelf();
  bind(CreateGroupUseCase).toSelf();
  bind(UpdateGroupUseCase).toSelf();
  bind(DeleteGroupUseCase).toSelf();
  bind(RemoveMemberFromGroupsUseCase).toSelf();

  // Events
  bind(DiscordDiTypes.Event).to(GroupMemberRemoveEvent);
});
