import { KanbanSquare } from "lucide-react";
import { BoardView } from "@/components/board/BoardView";
import { CreateFirstBoard } from "@/components/board/CreateFirstBoard";
import { BottomNav } from "@/components/shell/BottomNav";
import { MainContainer } from "@/components/shell/MainContainer";
import { Sidebar } from "@/components/shell/Sidebar";
import { SidebarProvider } from "@/components/shell/SidebarContext";
import { Shortcuts } from "@/components/home/Shortcuts";
import { BOARD_TEMPLATES } from "@/lib/board/templates";
import type { BoardData } from "@/lib/board/types";
export const dynamic = "force-dynamic";
export default async function Previa({ searchParams }: { searchParams: Promise<{ board?: string; nome?: string; tela?: string }> }) {
  const { board: id, nome, tela } = await searchParams;
  let content;
  if (id) {
    const t = BOARD_TEMPLATES.find((x) => x.id === id);
    const board: BoardData = {
      id: "00000000-0000-0000-0000-000000000000", name: nome ?? "Quadro", creationForm: "simple", intake: "members",
      stages: (t?.stages ?? []).map((s, i) => ({ id: `e${i}`, name: s.name, category: s.category, wipLimit: null, countsRework: false })),
      cards: [], members: [], myTasks: !!t?.options.myTasks, timeTracking: false, loadedAt: Date.now(),
    };
    content = <BoardView board={board} boards={[{ id: board.id, name: board.name, archived: false }]} myUserId="u"
      caps={{ fields: true, stages: true, boards: true, alcadas: true, create: true, readAll: true }} />;
  } else if (tela === "inicio") {
    content = (
    <main className="mx-auto max-w-4xl px-6 py-10 md:py-16">
      <div className="mb-6 empty:hidden">
        
      </div>
      <h1 className="text-3xl">Motor de quadros</h1>
      <p className="mt-2 max-w-xl text-secondary">
        Quadros, conversas e avisos da equipe num só lugar.
      </p>

      {true && (
        <section className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-(color:--tint-lime-line) bg-(--tint-lime) p-5">
          <div>
            <h2 className="text-lg">Comece pelo primeiro quadro</h2>
            <p className="mt-1 text-sm text-secondary">Escolha um modelo pronto e já saia com as etapas montadas.</p>
          </div>
          <CreateFirstBoard />
        </section>
      )}

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <a
          href="/board"
          className="group flex items-center gap-3 rounded-xl border border-surface-medium bg-surface-lowest p-5 shadow-premium-soft transition hover:shadow-premium-hover"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
            <KanbanSquare className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base">Quadros</h3>
            <p className="text-sm text-secondary">Kanban + lista, cards e checklists</p>
          </div>
        </a>
      </div>

      <Shortcuts shortcuts={[]} boards={[]} canManage />
    </main>
    );
  } else {
    content = (
      <div className="mx-auto flex min-h-[calc(100dvh-var(--bottom-nav))] max-w-md flex-col items-center justify-center p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white">
          <KanbanSquare className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl">Crie o primeiro quadro</h1>
        <p className="mb-6 mt-2 text-sm text-secondary">
          Escolha um modelo pronto, como comercial ou processos internos, e comece com as etapas já montadas.
        </p>
        <CreateFirstBoard />
      </div>
    );
  }
  return (<SidebarProvider><Sidebar user={{ email: "pessoa@exemplo.com.br", name: "Pessoa de teste", internal: true }} /><MainContainer>{content}</MainContainer><BottomNav /></SidebarProvider>);
}
