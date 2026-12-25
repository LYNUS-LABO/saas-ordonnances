import { Construction } from "lucide-react";
import { EmptyState } from "@/components/empty-state";

/**
 * Contenu provisoire d'un écran pas encore réalisé.
 * À remplacer par l'écran réel dans la tâche indiquée.
 */
export function PagePlaceholder({ title, task }: { title: string; task: string }) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
      <EmptyState
        icon={Construction}
        title="Cet écran est en cours de construction."
        description={`Il sera réalisé dans la tâche ${task}.`}
        className="shadow-sm"
      />
    </div>
  );
}
