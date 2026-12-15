import { AtividadePratica } from "../dominio/AtividadePratica.js";
import { TrabalhoEmGrupo } from "../dominio/TrabalhoEmGrupo.js";
import { Lembrete } from "../dominio/Lembrete.js";
import type { Workspace } from "../dominio/Workspace.js";
import { converterData } from "../persistencia/hidratacao.js";
import { criar, criarBotao } from "./elementos.js";

function criarCampo(rotulo: string, nome: string, tipo = "text", obrigatorio = false): HTMLElement {
    const label = criar("label", "campo", rotulo);
    const campo = tipo === "area" ? criar("textarea", "form-control") : criar("input", "form-control");

    campo.setAttribute("type", tipo);
    campo.name = nome;
    campo.required = obrigatorio;
    label.appendChild(campo);
    return label;
}

function criarSelecao(rotulo: string, nome: string, opcoes: [string, string][]): HTMLElement {
    const label = criar("label", "campo", rotulo);
    const selecao = criar("select", "form-select");
    selecao.name = nome;

    for (const [valor, texto] of opcoes) {
        selecao.add(new Option(texto, valor));
    }

    label.appendChild(selecao);
    return label;
}

function separarLinhas(texto: string): string[] {
    const linhas: string[] = [];

    for (const parte of texto.split("\n")) {
        const linha = parte.trim();

        if (linha.length > 0 && !linhas.includes(linha)) {
            linhas.push(linha);
        }
    }

    return linhas;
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
        const colegas: string[] = [];

        for (const parte of ler("colegas").split(",")) {
            const nome = parte.trim();

            if (nome.length > 0) {
                colegas.push(nome);
            }
        }

        const trabalho = new TrabalhoEmGrupo(titulo, descricao, workspace.codigo, dataLimite, colegas, ler("papel"));

        for (const etapa of separarLinhas(ler("tarefas"))) {
            const partes = etapa.split(";");
            const nomeDaEtapa = (partes[0] ?? "").trim();
            const responsavel = (partes[1] ?? "").trim();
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
    const formulario = criar("form", "formulario");
    const mensagem = criar("p", "alert alert-danger py-2 small mb-0 erro-formulario");
    mensagem.setAttribute("role", "alert");
    const especificos = criar("div", "campos");

    const opcoes: [string, string][] = [];

    for (const workspace of workspaces) {
        opcoes.push([workspace.codigo, workspace.nome]);
    }

    const disciplina = criarSelecao("Disciplina", "disciplina", opcoes);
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

    const enviar = criar("button", "btn btn-primary", "Adicionar item");
    enviar.type = "submit";
    const rodape = criar("div", "janela-rodape");
    rodape.append(criarBotao("Cancelar", "btn btn-link text-decoration-none", () => janela.close()), enviar);

    const topo = criar("div", "janela-topo");
    const fechar = criarBotao("", "btn-close", () => janela.close());
    fechar.setAttribute("aria-label", "Fechar");
    topo.append(criar("h2", "janela-titulo", "Novo item"), fechar);

    const linhaDoTopo = criar("div", "campos-lado-a-lado");
    linhaDoTopo.append(disciplina, tipo);

    formulario.append(
        topo,
        linhaDoTopo,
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
                mensagem.textContent = (erro as Error).message;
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
