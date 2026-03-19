import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

export interface ClickButton {
  id: string;
  name: string;
  count: number;
  lastClicked: bigint;
}

export function useListButtons() {
  const { actor, isFetching } = useActor();
  return useQuery<ClickButton[]>({
    queryKey: ["buttons"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = await actor.listButtons();
      return raw.map(([id, data]) => ({
        id,
        name: data.name,
        count: Number(data.count),
        lastClicked: data.lastClicked,
      }));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateButton() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      if (!actor) throw new Error("No actor");
      await actor.createButton(id, name);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["buttons"] }),
  });
}

export function useIncrementButton() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("No actor");
      await actor.incrementButton(id);
    },
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: ["buttons"] });
      const prev = qc.getQueryData<ClickButton[]>(["buttons"]);
      qc.setQueryData<ClickButton[]>(
        ["buttons"],
        (old) =>
          old?.map((b) =>
            b.id === id
              ? {
                  ...b,
                  count: b.count + 1,
                  lastClicked: BigInt(Date.now()) * 1_000_000n,
                }
              : b,
          ) ?? [],
      );
      return { prev };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.prev) qc.setQueryData(["buttons"], ctx.prev);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["buttons"] }),
  });
}

export function useDeleteButton() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("No actor");
      await actor.deleteButton(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["buttons"] }),
  });
}
