import Link from "next/link";
import { SearchX, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableCard, TableEmptyRow } from "@/components/data-table/table-card";
import { TablePagination } from "@/components/data-table/table-pagination";
import { getPagination, parsePageParam } from "@/lib/pagination";

type SearchParams = Record<string, string | string[] | undefined>;

// Patients fictifs (données de démonstration, jamais de données réelles).
const PRENOMS = ["Kossi", "Amélie", "Éric", "Nadine", "Sébastien", "Afi", "Romaric", "Grâce"];
const NOMS = [
  "Mensah",
  "Kouassi",
  "Dossou",
  "Agbossou",
  "Hounkpatin",
  "Adjovi",
  "Zinsou",
  "Ahouandjinou",
];
const PATIENTS = Array.from({ length: 42 }, (_, i) => ({
  id: `demo-${i + 1}`,
  nom: `${PRENOMS[i % PRENOMS.length]} ${NOMS[(i * 3) % NOMS.length]}`,
  age: 18 + ((i * 7) % 60),
  telephone: `+229 01 97 ${String(10 + i).padStart(2, "0")} ${String(30 + ((i * 11) % 60)).padStart(2, "0")} 00`,
}));

export async function DemoTable({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const vide = params.vide === "1";
  const lignes = vide ? [] : PATIENTS;
  const pagination = getPagination({ page: parsePageParam(params.page), total: lignes.length });
  const page = lignes.slice(pagination.skip, pagination.skip + pagination.pageSize);

  return (
    <TableCard
      aria-label="Patients (démonstration)"
      toolbar={
        <Button variant="outline" size="sm" asChild>
          <Link href={vide ? "/composants" : "/composants?vide=1"} scroll={false}>
            {vide ? "Afficher les patients" : "Simuler une liste vide"}
          </Link>
        </Button>
      }
      footer={
        <TablePagination pagination={pagination} pathname="/composants" searchParams={params} />
      }
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Patient</TableHead>
            <TableHead>Âge</TableHead>
            <TableHead>Téléphone</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {page.length === 0 ? (
            <TableEmptyRow
              colSpan={3}
              icon={vide ? Users : SearchX}
              title="Aucun patient pour l'instant"
              description="Les patients apparaissent ici dès la première ordonnance."
            />
          ) : (
            page.map((patient) => (
              <TableRow key={patient.id}>
                <TableCell className="font-medium">{patient.nom}</TableCell>
                <TableCell>{patient.age} ans</TableCell>
                <TableCell className="font-mono text-sm">{patient.telephone}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableCard>
  );
}
