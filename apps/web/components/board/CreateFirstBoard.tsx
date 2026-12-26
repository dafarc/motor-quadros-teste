"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { createBoard } from "@/app/auth/previa/fakes";
import { BOARD_TEMPLATES } from "@/lib/board/templates";

/** Os modelos e, por último, o quadro em branco (criar sem modelo). */
const CHOICES = [
  ...BOARD_TEMPLATES.map(({ id, label, description }) => ({ id, label, description })),
  { id: "", label: "Quadro em branco", description: "Sem etapas. Você cria as suas do zero." },
];

/**
 * Botão de quem começa do zero: escolhe um modelo, dá um nome e cai no quadro
 * pronto. Só para quem tem `board:configure` (a action confere de novo). Do
 * segundo quadro em diante o caminho é "Novo pipeline", no PipelineSelector,
 * que só existe dentro de um quadro aberto.
 */
export function CreateFirstBoard() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [templateId, setTemplateId] = useState(CHOICES[0]!.id);
  // null = a pessoa ainda não mexeu no nome: acompanha o modelo escolhido.
  const [typedName, setTypedName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suggestion = templateId ? CHOICES.find((c) => c.id === templateId)!.label : "";
  const name = typedName ?? suggestion;

  function close() {
    if (busy) return;
    setOpen(false);
    setError(null);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!name.trim()) {
      setError("Dê um nome ao quadro.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const id = await createBoard(name, templateId || undefined);
      // Continua ocupado até o quadro abrir, para um segundo clique não criar outro.
      router.push(`/auth/previa?board=${id}`);
    } catch {
      // Em produção o Next esconde o texto do erro do servidor; a mensagem é genérica.
      setError("Não foi possível criar o quadro. Recarregue a página e tente de novo.");
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="min-h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-high"
      >
        Criar primeiro quadro
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[110] flex items-start justify-center overflow-y-auto bg-black/40 p-4 text-left sm:p-8"
          onClick={close}
        >
          <form
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            onSubmit={submit}
            className="w-full max-w-2xl rounded-xl bg-white shadow-xl"
          >
            <div className="border-b border-neutral-200 p-5">
              <h2 className="text-lg font-semibold text-neutral-800">Criar primeiro quadro</h2>
              <p className="mt-1 text-sm text-neutral-600">
                Escolha um modelo para começar. Depois você muda o nome, as etapas e os campos.
              </p>
            </div>

            <div className="grid gap-5 p-5">
              <fieldset disabled={busy}>
                <legend className="mb-2 text-sm font-medium text-neutral-800">Modelo</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {CHOICES.map((c) => (
                    <label
                      key={c.id}
                      className="flex cursor-pointer items-start gap-3 rounded-lg border border-neutral-200 p-3 text-sm transition-colors hover:bg-neutral-50 has-checked:border-primary has-checked:bg-primary/5"
                    >
                      <input
                        type="radio"
                        name="modelo"
                        value={c.id}
                        checked={templateId === c.id}
                        onChange={() => setTemplateId(c.id)}
                        className="mt-0.5 shrink-0 accent-primary"
                      />
                      <span className="min-w-0">
                        <span className="block font-medium text-neutral-800">{c.label}</span>
                        <span className="mt-0.5 block text-neutral-600">{c.description}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="grid gap-1.5 text-sm font-medium text-neutral-800">
                Nome do quadro
                <input
                  value={name}
                  onChange={(e) => setTypedName(e.target.value)}
                  disabled={busy}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm font-normal outline-none focus:border-primary"
                />
              </label>

              {error && (
                <p role="alert" className="text-sm text-danger">
                  {error}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-neutral-200 p-4">
              <button
                type="button"
                onClick={close}
                disabled={busy}
                className="min-h-10 rounded-lg border border-neutral-300 px-4 text-sm font-medium text-neutral-700 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy}
                className="min-h-10 rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-high disabled:opacity-50"
              >
                {busy ? "Criando…" : "Criar quadro"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
