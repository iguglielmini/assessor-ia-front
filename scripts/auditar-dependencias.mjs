#!/usr/bin/env node
/**
 * Auditoria das dependências travadas no package-lock.json (npm audit), com a mesma regra no CI e local
 * (`npm run audit:deps`):
 *
 * - dependência de produção (vai para o site): falha a partir de severidade moderada;
 * - dependência de desenvolvimento (Jest, ESLint, tipos; só roda na máquina e no CI): falha em high e
 *   critical; moderada e low viram aviso.
 *
 * Exceção só pelo .npm-audit-ignore, uma por linha: `<GHSA-ID> <AAAA-MM-DD> <motivo>`. A data é a revisão:
 * depois dela a exceção vence e o job volta a falhar. Linha fora do formato também falha.
 */
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const ARQUIVO_EXCECOES = ".npm-audit-ignore";
const ORDEM = { info: 0, low: 1, moderate: 2, high: 3, critical: 4 };
const MINIMO = { producao: ORDEM.moderate, desenvolvimento: ORDEM.high };

const hoje = new Date().toISOString().slice(0, 10);
const problemas = [];

// Exceções -------------------------------------------------------------------------------------------
const excecoes = new Map();
if (existsSync(ARQUIVO_EXCECOES)) {
  readFileSync(ARQUIVO_EXCECOES, "utf8")
    .split("\n")
    .forEach((linha, i) => {
      const texto = linha.trim();
      if (!texto || texto.startsWith("#")) return;
      const m = texto.match(/^(GHSA(?:-[23456789cfghjmpqrvwx]{4}){3})\s+(\d{4}-\d{2}-\d{2})\s+(\S.*)$/);
      if (!m) {
        problemas.push(`${ARQUIVO_EXCECOES}:${i + 1}: formato inválido (esperado: <GHSA-ID> <AAAA-MM-DD> <motivo>)`);
        return;
      }
      const [, id, data, motivo] = m;
      if (data < hoje) problemas.push(`${ARQUIVO_EXCECOES}:${i + 1}: a exceção ${id} venceu em ${data}. Revise.`);
      else excecoes.set(id, { data, motivo });
    });
}

// npm audit ------------------------------------------------------------------------------------------
function auditar(args) {
  const r = spawnSync("npm", ["audit", "--json", ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  try {
    const json = JSON.parse(r.stdout);
    if (json.error) throw new Error(json.error.summary ?? "erro do npm audit");
    return json;
  } catch (e) {
    // Sem JSON é falha do próprio npm (rede, registro fora): não dá para dizer que está limpo.
    console.error(`npm audit ${args.join(" ")} não respondeu: ${e.message}\n${r.stderr}`);
    process.exit(2);
  }
}

const todas = auditar([]);
const deProducao = new Set(Object.keys(auditar(["--omit=dev"]).vulnerabilities ?? {}));

// Um aviso pode aparecer em vários pacotes: junta por GHSA.
const avisos = new Map();
for (const [pacote, v] of Object.entries(todas.vulnerabilities ?? {})) {
  for (const via of v.via) {
    if (typeof via === "string") continue; // herdada de outro pacote; o aviso aparece lá
    const id = via.url?.match(/GHSA(?:-[a-z0-9]{4}){3}/)?.[0] ?? String(via.source);
    const atual = avisos.get(id) ?? { id, severidade: via.severity, titulo: via.title, pacotes: new Set(), producao: false };
    atual.pacotes.add(`${pacote} ${via.range}`);
    atual.producao ||= deProducao.has(pacote);
    avisos.set(id, atual);
  }
}

// Decide -----------------------------------------------------------------------------------------------
const linhas = [];
let bloqueantes = 0;
let usadas = 0;
for (const a of [...avisos.values()].sort((x, y) => ORDEM[y.severidade] - ORDEM[x.severidade])) {
  const escopo = a.producao ? "producao" : "desenvolvimento";
  const excecao = excecoes.get(a.id);
  let situacao;
  if (excecao) {
    usadas++;
    situacao = `exceção até ${excecao.data}`;
  } else if (ORDEM[a.severidade] >= MINIMO[escopo]) {
    bloqueantes++;
    situacao = "BLOQUEIA";
  } else {
    situacao = "aviso";
  }
  linhas.push({ ...a, escopo, situacao });
}

const tabela = [
  "| Aviso | Severidade | Escopo | Pacotes | Situação |",
  "|---|---|---|---|---|",
  ...linhas.map(
    (l) =>
      `| [${l.id}](https://github.com/advisories/${l.id}) ${l.titulo.replaceAll("|", "/")} | ${l.severidade} | ${l.escopo} | ${[...l.pacotes].join("<br>")} | ${l.situacao} |`,
  ),
].join("\n");

const total = Object.keys(todas.vulnerabilities ?? {}).length;
console.log(`npm audit: ${avisos.size} aviso(s) em ${total} pacote(s); ${excecoes.size} exceção(ões) no ${ARQUIVO_EXCECOES}.`);
if (linhas.length) console.log(`\n${tabela}\n`);
for (const p of problemas) console.error(p);

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `## Dependências (npm audit)\n\n${linhas.length ? tabela : "Nenhuma vulnerabilidade conhecida."}\n\n${problemas.map((p) => `- ${p}`).join("\n")}\n`,
  );
}

// Exceção cadastrada que nem aparece mais no audit: avisa para limpar o arquivo.
for (const id of excecoes.keys()) {
  if (!avisos.has(id)) console.warn(`${ARQUIVO_EXCECOES}: ${id} não aparece mais no audit. Dá para tirar a exceção.`);
}

if (bloqueantes || problemas.length) {
  console.error(
    `\nFalhou: ${bloqueantes} vulnerabilidade(s) acima do limite e ${problemas.length} problema(s) nas exceções. ` +
      "Atualize a dependência; se não houver como, registre a exceção com motivo e data.",
  );
  process.exit(1);
}
console.log(`OK: nada acima do limite (produção: moderate+, desenvolvimento: high+). Exceções usadas: ${usadas}.`);
