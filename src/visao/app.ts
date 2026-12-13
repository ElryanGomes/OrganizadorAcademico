import { Dashboard } from "../dominio/Dashboard.js";
import type { ItemAcademico } from "../dominio/ItemAcademico.js";
import type { Workspace } from "../dominio/Workspace.js";
import { carregarEstudante, restaurarDados, salvarEstudante } from "./armazenamento.js";
import { criarCartao, type AcoesDoCartao } from "./cartao.js";
import { criar, criarBotao } from "./elementos.js";
import { abrirFormulario } from "./formulario.js";

const CORES = ["#5b4ee6", "#0f8f8a", "#d2586b", "#c27713", "#2f7ad1", "#7a8b1f"];

let estudante = carregarEstudante();
let dashboard = new Dashboard(estudante);

// página aberta: "inicio", "atividades" ou o código de uma disciplina
let pagina = "inicio";
let filtro = "tudo";
let ordem = "prazo";
let busca = "";

const app = document.getElementById("app") as HTMLElement;
const menu = document.getElementById("menu") as HTMLElement;
const janela = document.getElementById("janela") as HTMLDialogElement;
const aviso = document.getElementById("aviso") as HTMLElement;
let relogioDoAviso = 0;

function avisar(texto: string, erro = false): void {
    aviso.textContent = texto;
    aviso.className = erro ? "visivel erro" : "visivel";
    window.clearTimeout(relogioDoAviso);
    relogioDoAviso = window.setTimeout(() => (aviso.className = ""), 3000);
}

// faz a mudança no Domínio, salva e redesenha; mostra o erro se o Domínio recusar
function executar(acao: () => void, mensagem = "Salvo!"): boolean {
    try {
        acao();
        salvarEstudante(estudante);
        desenhar(false);
        avisar(mensagem);
        return true;
    } catch (erro) {
        desenhar(false);
        avisar(erro instanceof Error ? erro.message : "Não foi possível salvar.", true);
        return false;
    }
}

function confirmar(pergunta: string, aoConfirmar: () => void): void {
    const rodape = criar("div", "rodape");
    rodape.append(
        criarBotao("Cancelar", "botao", () => janela.close()),
        criarBotao("Confirmar", "botao principal", () => {
            janela.close();
            aoConfirmar();
        })
    );
    janela.replaceChildren(criar("h2", "", pergunta), rodape);
    janela.showModal();
}

const acoes: AcoesDoCartao = {
    marcarTarefa: (item, descricao) => executar(() => item.marcarTarefa(descricao), "Passo concluído!"),
    concluir: item => executar(() => item.concluir(), "Atividade concluída! 🎉"),
    alternarFixacao: item => executar(() => item.alternarFixacao()),
    remover: item => confirmar(`Excluir "${item.titulo}"?`, () => {
        executar(() => estudante.buscarWorkspacePorCodigo(item.workspaceId)?.removerItem(item.id), "Item excluído.");
    }),
};

function corDe(codigo: string): string {
    const posicao = estudante.listarWorkspaces().findIndex(w => w.codigo === codigo);
    return CORES[posicao % CORES.length] ?? "#5b4ee6";
}

function criarGrade(itens: ItemAcademico[], mostrarDisciplina: boolean, vazio: string): HTMLElement {
    const grade = criar("div", "grade");

    for (const item of itens) {
        const disciplina = mostrarDisciplina ? item.workspaceId : "";
        const cartao = criarCartao(item, disciplina, acoes);
        cartao.style.setProperty("--cor", corDe(item.workspaceId));
        grade.appendChild(cartao);
    }

    if (itens.length === 0) {
        grade.appendChild(criar("p", "vazio", vazio));
    }

    return grade;
}

function criarTitulo(texto: string, quantidade: number): HTMLElement {
    const titulo = criar("h2", "", texto);
    titulo.appendChild(criar("span", "contador", String(quantidade)));
    return titulo;
}

function criarCapa(titulo: string, subtitulo: string): HTMLElement {
    const capa = criar("header", "capa");
    capa.append(criar("h1", "", titulo), criar("p", "", subtitulo));
    return capa;
}

// lista curta da tela inicial: uma linha por item, com atalho para a disciplina
function criarLinhas(itens: ItemAcademico[], filtroAoAbrir: string, vazio: string): HTMLElement {
    const lista = criar("div", "linhas");

    for (const item of itens) {
        const linha = criar("div", "linha");
        linha.style.setProperty("--cor", corDe(item.workspaceId));
        linha.classList.toggle("atrasado", item.estaAtrasado());

        const data = item.obterDataLimite() ?? item.obterDataAviso();
        const disciplina = estudante.buscarWorkspacePorCodigo(item.workspaceId)?.nome ?? item.workspaceId;
        const quando = data ? ` · ${data.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}` : "";

        const textos = criar("div", "linha-texto");
        textos.append(criar("strong", "", item.titulo), criar("span", "", disciplina + quando));

        linha.append(
            criar("span", "bolinha"),
            textos,
            criarBotao("Abrir", "botao", () => irPara(item.workspaceId, filtroAoAbrir))
        );
        lista.appendChild(linha);
    }

    if (itens.length === 0) {
        lista.appendChild(criar("p", "vazio", vazio));
    }

    return lista;
}

function desenharInicio(): void {
    const proximos = dashboard.obterProximosPrazos();
    const atrasadas = dashboard.obterAtividadesAtrasadas();
    const fixados = dashboard.obterLembretesFixados();
    const pendencias = dashboard.contarPendenciasPorDisciplina();

    const hoje = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    app.appendChild(criarCapa(`Olá, ${estudante.nome}!`, `Hoje é ${hoje}.`));

    const indicadores = criar("div", "indicadores");
    const numeros: [number, string, string][] = [
        [proximos.length, "prazos nos próximos 7 dias", "#5b4ee6"],
        [atrasadas.length, "atividades em atraso", "#e0455e"],
        [dashboard.contarAtividadesConcluidasNaSemana(), "concluídas na semana", "#1d9e6f"],
        [dashboard.contarAtividadesConcluidasNoMes(), "concluídas no mês", "#2f7ad1"],
    ];

    for (const [numero, rotulo, cor] of numeros) {
        const indicador = criar("div", "indicador");
        indicador.style.setProperty("--cor", cor);
        indicador.append(criar("strong", "", String(numero)), criar("span", "", rotulo));
        indicadores.appendChild(indicador);
    }

    const disciplinas = criar("div", "grade");

    for (const workspace of estudante.listarWorkspaces()) {
        const cartao = criarBotao("", "disciplina", () => irPara(workspace.codigo));
        cartao.style.setProperty("--cor", corDe(workspace.codigo));

        const topo = criar("span", "disciplina-topo");
        topo.append(criar("strong", "", workspace.nome), criar("span", "", workspace.professor));

        const corpo = criar("span", "disciplina-corpo");
        corpo.textContent = `${pendencias.get(workspace.nome) ?? 0} pendente(s) · ${workspace.calcularTaxaConclusao()}% concluído`;

        cartao.append(topo, corpo);
        disciplinas.appendChild(cartao);
    }

    app.append(
        indicadores,
        criarTitulo("Atividades em atraso", atrasadas.length),
        criarLinhas(atrasadas, "atrasadas", "Nenhuma atividade atrasada. Muito bem!"),
        criarTitulo("Próximos prazos da semana", proximos.length),
        criarLinhas(proximos, "pendentes", "Sem prazos nos próximos 7 dias."),
        criarTitulo("Mural de lembretes fixados", fixados.length),
        criarLinhas(fixados, "fixados", "Nenhum lembrete fixado."),
        criarTitulo("Disciplinas", estudante.listarWorkspaces().length),
        disciplinas
    );
}

// pede ao Domínio a ordem, o filtro e a busca; a tela só cruza os resultados
function consultar(workspace: Workspace): ItemAcademico[] {
    const ordenados: Record<string, () => ItemAcademico[]> = {
        prazo: () => workspace.ordenarPorPrazo(),
        cadastro: () => workspace.ordenarPorDataCriacao(),
        origem: () => workspace.ordenarPorOrigem(),
    };
    const filtrados: Record<string, () => ItemAcademico[]> = {
        tudo: () => workspace.listarItens(),
        pendentes: () => workspace.listarAtividadesPendentes(),
        concluidas: () => workspace.listarConcluidos(),
        atrasadas: () => workspace.listarAtrasados(),
        fixados: () => workspace.filtrarLembretesFixados(),
    };

    const doFiltro = filtrados[filtro]?.() ?? [];
    const daBusca = workspace.buscarPorTexto(busca);
    const emOrdem = ordenados[ordem]?.() ?? [];

    return emOrdem.filter(item => doFiltro.includes(item) && daBusca.includes(item));
}

function desenharResultados(resultados: HTMLElement): void {
    resultados.replaceChildren();

    if (pagina === "atividades") {
        for (const workspace of estudante.listarWorkspaces()) {
            const itens = consultar(workspace);

            if (itens.length > 0) {
                resultados.append(criarTitulo(workspace.nome, itens.length), criarGrade(itens, false, ""));
            }
        }

        if (resultados.childElementCount === 0) {
            resultados.appendChild(criar("p", "vazio", "Nada encontrado."));
        }

        return;
    }

    const workspace = estudante.buscarWorkspacePorCodigo(pagina);

    if (!workspace) {
        return;
    }

    const itens = consultar(workspace);
    const semConsulta = filtro === "tudo" && busca.trim() === "";
    const fixados = semConsulta ? workspace.filtrarLembretesFixados() : [];
    const demais = itens.filter(item => !fixados.includes(item));

    if (fixados.length > 0) {
        resultados.append(criarTitulo("📌 Em destaque", fixados.length), criarGrade(fixados, false, ""));
    }

    resultados.append(criarTitulo("Mural", demais.length), criarGrade(demais, false, "Nada encontrado."));
}

function desenharConsulta(): void {
    const resultados = criar("section");
    const barra = criar("div", "barra-busca");

    const campo = criar("input");
    campo.type = "search";
    campo.placeholder = "Buscar no título ou na descrição…";
    campo.value = busca;
    campo.addEventListener("input", () => {
        busca = campo.value;
        desenharResultados(resultados);
    });

    const selecao = criar("select");
    selecao.setAttribute("aria-label", "Ordenar por");
    selecao.add(new Option("Prazo mais próximo", "prazo"));
    selecao.add(new Option("Data de cadastro", "cadastro"));
    selecao.add(new Option("Origem", "origem"));
    selecao.value = ordem;
    selecao.addEventListener("change", () => {
        ordem = selecao.value;
        desenharResultados(resultados);
    });

    barra.append(campo, selecao);

    const filtros = criar("div", "filtros");
    const opcoes = [
        ["tudo", "Tudo"],
        ["pendentes", "Pendentes"],
        ["concluidas", "Concluídas"],
        ["atrasadas", "Atrasadas"],
        ["fixados", "Lembretes fixados"],
    ] as const;

    for (const [valor, texto] of opcoes) {
        filtros.appendChild(criarBotao(texto, valor === filtro ? "filtro ativo" : "filtro", () => {
            filtro = valor;
            desenhar(false);
        }));
    }

    app.append(barra, filtros, resultados);
    desenharResultados(resultados);
}

function desenharMenu(): void {
    menu.replaceChildren();

    const adicionar = (texto: string, destino: string, cor?: string) => {
        const botao = criarBotao("", destino === pagina ? "menu-item ativo" : "menu-item", () => irPara(destino));
        const bolinha = criar("span", "bolinha");

        if (cor) {
            bolinha.style.setProperty("--cor", cor);
        }

        botao.append(bolinha, criar("span", "", texto));
        menu.appendChild(botao);
    };

    adicionar("Início", "inicio");
    adicionar("Todas as atividades", "atividades");
    menu.appendChild(criar("p", "menu-titulo", "Disciplinas"));

    for (const workspace of estudante.listarWorkspaces()) {
        adicionar(workspace.nome, workspace.codigo, corDe(workspace.codigo));
    }
}

function desenhar(animar: boolean): void {
    desenharMenu();
    app.classList.toggle("animar", animar);
    app.style.removeProperty("--cor");
    app.replaceChildren();

    if (pagina === "inicio") {
        desenharInicio();
        return;
    }

    const workspace = estudante.buscarWorkspacePorCodigo(pagina);

    if (workspace) {
        app.style.setProperty("--cor", corDe(workspace.codigo));
        const detalhes = [workspace.codigo, `Prof. ${workspace.professor}`, workspace.salaOuLink, workspace.horario];
        const resumo = `${workspace.calcularTotalAtividades()} atividade(s) · ${workspace.calcularTaxaConclusao()}% concluído`;
        app.appendChild(criarCapa(workspace.nome, `${detalhes.filter(Boolean).join(" · ")} — ${resumo}`));
    } else {
        app.appendChild(criarCapa("Todas as atividades", "Busque, filtre e ordene em todas as disciplinas."));
    }

    desenharConsulta();
}

function irPara(destino: string, filtroInicial = "tudo"): void {
    pagina = destino;
    filtro = filtroInicial;
    busca = "";
    desenhar(true);
    window.scrollTo({ top: 0 });
}

document.getElementById("novo")?.addEventListener("click", () => {
    const atual = estudante.buscarWorkspacePorCodigo(pagina)?.codigo;
    abrirFormulario(janela, estudante.listarWorkspaces(), atual, acao => executar(acao, "Item adicionado!"));
});

document.getElementById("restaurar")?.addEventListener("click", () => {
    confirmar("Apagar suas mudanças e voltar aos dados de exemplo?", () => {
        restaurarDados();
        estudante = carregarEstudante();
        dashboard = new Dashboard(estudante);
        irPara("inicio");
    });
});

desenhar(true);
