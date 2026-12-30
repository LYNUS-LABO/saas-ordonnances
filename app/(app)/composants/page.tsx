import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pill, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { isDemoAllowed } from "@/lib/infra/deployment";
import { DemoDialogs, DemoToasts } from "./_demo/demo-dialogs";
import { DemoForm } from "./_demo/demo-form";
import { DemoTable } from "./_demo/demo-table";

export const metadata: Metadata = { title: "Composants" };

type SearchParams = Record<string, string | string[] | undefined>;

/**
 * Catalogue des composants de base (T008), pour l'équipe.
 * Visible en local et sur les previews ; introuvable ailleurs, production comprise
 * (S14 : aucune donnée fictive). Voir isDemoAllowed().
 */
export default function ComposantsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  if (!isDemoAllowed()) notFound();

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold sm:text-3xl">Composants de base</h1>
        <p className="max-w-2xl text-muted-foreground">
          Page réservée à l&apos;équipe (absente en production). Le code de chaque exemple est dans{" "}
          <code className="font-mono text-sm">app/(app)/composants/_demo/</code>.
        </p>
      </header>

      <Section title="Boutons" description="components/ui/button.tsx">
        <div className="flex flex-wrap items-center gap-3">
          <Button>
            <Plus data-icon="inline-start" aria-hidden />
            Nouvelle ordonnance
          </Button>
          <Button variant="outline">Exporter</Button>
          <Button variant="secondary">Secondaire</Button>
          <Button variant="ghost">Discret</Button>
          <Button variant="destructive">Invalider</Button>
          <Button variant="link">Lien</Button>
          <Button disabled>Désactivé</Button>
        </div>
      </Section>

      <Section
        title="Formulaire"
        description="TextField, TextareaField, FormAlert, SubmitButton, useActionToast (components/forms/)"
      >
        <div className="rounded-lg border bg-card p-4 shadow-sm sm:p-6">
          <DemoForm />
        </div>
      </Section>

      <Section
        title="Tableau paginé"
        description="TableCard, TableEmptyRow, TablePagination (components/data-table/), lib/pagination.ts"
      >
        <Suspense fallback={<div className="h-96 animate-pulse rounded-lg border bg-card" />}>
          <DemoTable searchParams={searchParams} />
        </Suspense>
      </Section>

      <Section title="État vide" description="components/empty-state.tsx">
        <EmptyState
          icon={Pill}
          title="Votre catalogue est vide"
          description="Ajoutez les médicaments que vous prescrivez le plus : ils seront proposés à la rédaction."
          action={
            <Button>
              <Plus data-icon="inline-start" aria-hidden />
              Ajouter un médicament
            </Button>
          }
        />
      </Section>

      <Section title="Toasts" description="sonner : toast.success(), toast.error()…">
        <DemoToasts />
      </Section>

      <Section title="Dialogues de confirmation" description="components/confirm-dialog.tsx">
        <DemoDialogs />
      </Section>
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="font-mono text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}
