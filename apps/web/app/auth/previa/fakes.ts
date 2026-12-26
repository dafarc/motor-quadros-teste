// Só na branch de demonstração: nada aqui fala com o banco.
let n = 0;
export async function createBoard(name: string, templateId?: string) {
  await new Promise((r) => setTimeout(r, 600));
  return `${templateId ?? "branco"}&nome=${encodeURIComponent(name)}`;
}
export async function createCardInStage(_b: string, title: string, stageId: string) {
  n += 1;
  return { id: `c${n}`, number: n, title, stageId, position: n * 1000, requesterName: "David", blockedReason: undefined as string | undefined };
}
export async function moveCard(..._a: unknown[]): Promise<{ ok: true } | { ok: false; reason: string }> {
  return { ok: true };
}
