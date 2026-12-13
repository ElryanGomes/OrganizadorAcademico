import { AtividadePratica } from "../dominio/AtividadePratica.js";
import { TrabalhoEmGrupo } from "../dominio/TrabalhoEmGrupo.js";
import { Lembrete } from "../dominio/Lembrete.js";
import type { Workspace } from "../dominio/Workspace.js";
import { converterData } from "../persistencia/hidratacao.js";
import { criar, criarBotao } from "./elementos.js";

function criarCampo(rotulo: string, nome: string, tipo = "text", obrigatorio = false): HTMLElement {
    const label = criar("label", "", rotulo);
    const campo = tipo === "area" ? criar("textarea") : criar("input");

    if (campo instanceof HTMLInputElement) {
        campo.type = tipo;
    }

    campo.name = nome;
    campo.required = obrigatorio;
    label.appendChild(campo);
    return label;
}

function criarSelecao(rotulo: string, nome: string, opcoes: [string, string][]): HTMLElement {
    const label = criar("label", "", rotulo);
    const selecao = criar("select");
    selecao.name = nome;

    for (const [valor, texto] of opcoes) {
        selecao.add(new Option(texto, valor));
    }

    label.appendChild(selecao);
    return label;
}

// uma linha por item, sem vazias e sem repetidas
function separarLinhas(texto: string): string[] {
    const linhas = texto.split("\n").map(linha => linha.trim()).filter(linha => linha.length > 0);
    return [...new Set(linhas)];
}

function camposDoTipo(tipo: string): HTMLElement[] {
    if (tipo === "lembrete") {
        return [
            criarCampo("Etiqueta (ex.: Aviso de Aula)", "etiqueta", "text", true),
            criarCampo("Data do aviso", "dataAviso", "date"),
        ];
    }

    if (tipo === "trabalho") {
        return [
            criarCampo("Prazo", "dataLimite", "date", true),
            criarCampo("Colegas (separados por vírgula)", "colegas", "text", true),
            criarCampo("Seu papel", "papel", "text", true),
            criarCampo("Etapas (uma por linha: etapa; responsável)", "tarefas", "area", true),
        ];
    }

    return [
        criarCampo("Prazo", "dataLimite", "date", true),
        criarSelecao("Origem", "origem", [["PROFESSOR", "Professor"], ["AUTOESTUDO", "Autoestudo"]]),
        criarCampo("Checklist (um passo por linha)", "tarefas", "area"),
        criarCampo("Link de entrega", "link", "url"),
    ];
}

function adicionarItem(workspace: Workspace, dados: FormData): void {
    const ler = (nome: string) => String(dados.get(nome) ?? "").trim();
    const tipo = ler("tipo");
    const titulo = ler("titulo");
    const descricao = ler("descricao");

    if (tipo === "lembrete") {
        const dataAviso = ler("dataAviso") ? converterData(ler("dataAviso")) : undefined;
        workspace.adicionarItem(new Lembrete(titulo, descricao, workspace.codigo, ler("etiqueta"), dataAviso));
        return;
    }

    const dataLimite = converterData(ler("dataLimite"));

    if (tipo === "trabalho") {
        const colegas = ler("colegas").split(",").map(nome => nome.trim()).filter(nome => nome.length > 0);
        const trabalho = new TrabalhoEmGrupo(titulo, descricao, workspace.codigo, dataLimite, colegas, ler("papel"));

        const etapas = separarLinhas(ler("tarefas"));

        if (etapas.length === 0) {
            throw new Error("Informe pelo menos uma etapa.");
        }

        for (const etapa of etapas) {
            const [nomeDaEtapa = "", responsavel = ""] = etapa.split(";").map(parte => parte.trim());
            trabalho.adicionarEtapa({ titulo: nomeDaEtapa, responsavel: responsavel || "Eu", entregue: false });
        }

        workspace.adicionarItem(trabalho);
        return;
    }

    const origem = ler("origem") === "AUTOESTUDO" ? "AUTOESTUDO" : "PROFESSOR";
    const atividade = new AtividadePratica(
        titulo, descricao, workspace.codigo, dataLimite, origem, undefined, undefined, ler("link") || undefined
    );

    for (const passo of separarLinhas(ler("tarefas"))) {
        atividade.adicionarItemChecklist({ descricao: passo, feita: false });
    }

    workspace.adicionarItem(atividade);
}

export function abrirFormulario(
    janela: HTMLDialogElement,
    workspaces: Workspace[],
    codigoAtual: string | undefined,
    salvar: (acao: () => void) => boolean
): void {
    const formulario = criar("form");
    const mensagem = criar("p", "erro-formulario");
    const especificos = criar("div", "campos");

    const disciplina = criarSelecao("Disciplina", "disciplina", workspaces.map(w => [w.codigo, w.nome]));
    const tipo = criarSelecao("Tipo", "tipo", [
        ["atividade", "Atividade prática"],
        ["trabalho", "Trabalho em grupo"],
        ["lembrete", "Lembrete"],
    ]);

    if (codigoAtual) {
        (disciplina.querySelector("select") as HTMLSelectElement).value = codigoAtual;
    }

    especificos.append(...camposDoTipo("atividade"));
    tipo.addEventListener("change", () => {
        const escolhido = (tipo.querySelector("select") as HTMLSelectElement).value;
        especificos.replaceChildren(...camposDoTipo(escolhido));
    });

    const enviar = criar("button", "botao principal", "Adicionar");
    enviar.type = "submit";
    const rodape = criar("div", "rodape");
    rodape.append(criarBotao("Cancelar", "botao", () => janela.close()), enviar);

    formulario.append(
        criar("h2", "", "Novo item"),
        disciplina,
        tipo,
        criarCampo("Título", "titulo", "text", true),
        criarCampo("Descrição", "descricao", "area"),
        especificos,
        mensagem,
        rodape
    );

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();
        const dados = new FormData(formulario);
        const workspace = workspaces.find(w => w.codigo === dados.get("disciplina"));

        const gravar = () => {
            try {
                adicionarItem(workspace as Workspace, dados);
            } catch (erro) {
                // mostra o motivo dentro da janela, onde dá para ler
                mensagem.textContent = erro instanceof Error ? erro.message : "Não foi possível salvar.";
                throw erro;
            }
        };

        if (workspace && salvar(gravar)) {
            janela.close();
        }
    });

    janela.replaceChildren(formulario);
    janela.showModal();
}
