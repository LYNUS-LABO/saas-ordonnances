import { Construction } from "lucide-react";

/**
 * Contenu provisoire d'un écran pas encore réalisé.
 * À remplacer par l'écran réel dans la tâche indiquée.
 */
export function PagePlaceholder({ title, task }: { title: string; task: string }) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed bg-card px-6 py-16 text-center shadow-sm">
        <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <Construction className="size-6" aria-hidden />
        </span>
        <p className="font-medium">Cet écran est en cours de construction.</p>
        <p className="text-sm text-muted-foreground">Il sera réalisé dans la tâche {task}.</p>
      </div>
    </div>
  );
}
