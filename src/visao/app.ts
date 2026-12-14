import { Dashboard } from "../dominio/Dashboard.js";
import type { ItemAcademico } from "../dominio/ItemAcademico.js";
import type { Workspace } from "../dominio/Workspace.js";
import { carregarEstudante, restaurarDados, salvarEstudante } from "./armazenamento.js";
import { criarAviso, criarCartao, type AcoesDoCartao } from "./cartao.js";
import { criar, criarBarra, criarBotao, criarIcone, formatarData } from "./elementos.js";
import { abrirFormulario } from "./formulario.js";

const CORES = ["#1967d2", "#0b8043", "#8e24aa", "#c2410c", "#ad1457", "#00796b"];

let estudante = carregarEstudante();
let dashboard = new Dashboard(estudante);

let pagina = "inicio";
let filtro = "tudo";
let ordem = "prazo";
let busca = "";
let disciplinasAbertas = localStorage.getItem("disciplinas-abertas") !== "nao";
const itensAbertos = new Set<string>();

const app = document.getElementById("app") as HTMLElement;
const menu = document.getElementById("menu") as HTMLElement;
const gaveta = document.getElementById("gaveta") as HTMLElement;
const cortina = document.getElementById("cortina") as HTMLElement;
const botaoDoMenu = document.getElementById("abrir-menu") as HTMLButtonElement;
const tituloDaPagina = document.getElementById("titulo-pagina") as HTMLElement;
const janela = document.getElementById("janela") as HTMLDialogElement;
const aviso = document.getElementById("aviso") as HTMLElement;
const botaoDoTema = document.getElementById("tema") as HTMLButtonElement;
let relogioDoAviso = 0;

function avisar(texto: string, erro = false): void {
    aviso.textContent = texto;
    aviso.className = erro ? "aviso visivel erro" : "aviso visivel";
    window.clearTimeout(relogioDoAviso);
    relogioDoAviso = window.setTimeout(() => (aviso.className = "aviso"), 3000);
}

function executar(acao: () => void, mensagem = "Alterações salvas."): boolean {
    try {
        acao();
        salvarEstudante(estudante);
        desenhar();
        avisar(mensagem);
        return true;
    } catch (erro) {
        desenhar();
        avisar(erro instanceof Error ? erro.message : "Não foi possível salvar.", true);
        return false;
    }
}

function confirmar(pergunta: string, textoDoBotao: string, aoConfirmar: () => void): void {
    const rodape = criar("div", "janela-rodape");
    rodape.append(
        criarBotao("Cancelar", "btn btn-link text-decoration-none", () => janela.close()),
        criarBotao(textoDoBotao, "btn btn-danger", () => {
            janela.close();
            aoConfirmar();
        })
    );
    janela.replaceChildren(criar("h2", "janela-titulo mb-3", pergunta), rodape);
    janela.showModal();
}

const acoes: AcoesDoCartao = {
    marcarTarefa: (item, descricao) => executar(() => item.marcarTarefa(descricao), "Passo marcado como feito."),
    concluir: item => executar(() => item.concluir(), "Atividade concluída."),
    alternarFixacao: item => executar(() => item.alternarFixacao(), item.estaFixado() ? "Lembrete desafixado." : "Lembrete fixado no mural."),
    remover: item => confirmar(`Excluir "${item.titulo}"?`, "Excluir", () => {
        executar(() => estudante.buscarWorkspacePorCodigo(item.workspaceId)?.removerItem(item.id), "Item excluído.");
    }),
    abrirNaDisciplina: item => abrirItem(item, "tudo"),
    lembrarAbertura: (item, aberto) => {
        if (aberto) {
            itensAbertos.add(item.id);
        } else {
            itensAbertos.delete(item.id);
        }
    },
};

function corDe(codigo: string): string {
    const posicao = estudante.listarWorkspaces().findIndex(w => w.codigo === codigo);
    return CORES[posicao % CORES.length] ?? "#1967d2";
}

function nomeDe(codigo: string): string {
    return estudante.buscarWorkspacePorCodigo(codigo)?.nome ?? codigo;
}

function abrirItem(item: ItemAcademico, filtroAoAbrir: string): void {
    itensAbertos.add(item.id);
    irPara(item.workspaceId, filtroAoAbrir);
    document.querySelector(`[data-id="${CSS.escape(item.id)}"]`)?.scrollIntoView({ block: "center" });
}

function criarSecao(titulo: string, quantidade?: number): HTMLElement {
    const cabecalho = criar("h2", "secao-titulo", titulo);

    if (quantidade !== undefined) {
        cabecalho.appendChild(criar("span", "badge rounded-pill contador", String(quantidade)));
    }

    return cabecalho;
}

function criarVazio(texto: string): HTMLElement {
    return criar("p", "vazio", texto);
}

function criarLista(itens: ItemAcademico[], mostrarDisciplina: boolean, vazio: string): HTMLElement {
    const lista = criar("div", "lista-itens");

    for (const item of itens) {
        const disciplina = mostrarDisciplina ? nomeDe(item.workspaceId) : "";
        const cartao = criarCartao(item, disciplina, itensAbertos.has(item.id), acoes);
        cartao.dataset["id"] = item.id;
        cartao.style.setProperty("--cor", corDe(item.workspaceId));
        lista.appendChild(cartao);
    }

    if (itens.length === 0) {
        lista.appendChild(criarVazio(vazio));
    }

    return lista;
}

function criarMural(itens: ItemAcademico[], mostrarDisciplina: boolean, vazio: string): HTMLElement {
    const mural = criar("div", "row g-3");

    for (const item of itens) {
        const coluna = criar("div", mostrarDisciplina ? "col-md-6 col-xl-4" : "col-md-6");
        const disciplina = mostrarDisciplina ? nomeDe(item.workspaceId) : "";
        const cartao = criarAviso(item, disciplina, acoes);
        cartao.style.setProperty("--cor", corDe(item.workspaceId));
        coluna.appendChild(cartao);
        mural.appendChild(coluna);
    }

    if (itens.length === 0) {
        mural.appendChild(criarVazio(vazio));
    }

    return mural;
}

function criarPrazos(itens: ItemAcademico[], filtroAoAbrir: string, vazio: string, mostrarDisciplina = true): HTMLElement {
    const lista = criar("div", "prazos");

    for (const item of itens) {
        const linha = criarBotao("", "prazo", () => abrirItem(item, filtroAoAbrir));
        linha.style.setProperty("--cor", corDe(item.workspaceId));
        linha.classList.toggle("atrasado", item.estaAtrasado());

        const data = item.obterDataLimite() ?? item.obterDataAviso();
        const quando = data ? formatarData(data) : "";

        const textos = criar("span", "prazo-textos");
        textos.appendChild(criar("span", "prazo-titulo", item.titulo));

        if (mostrarDisciplina) {
            textos.appendChild(criar("span", "prazo-disciplina", nomeDe(item.workspaceId)));
            linha.append(criar("span", "bolinha"), textos, criar("span", "prazo-data", quando));
        } else {
            textos.appendChild(criar("span", "prazo-data", quando));
            linha.append(criar("span", "bolinha"), textos);
        }
        lista.appendChild(linha);
    }

    if (itens.length === 0) {
        lista.appendChild(criarVazio(vazio));
    }

    return lista;
}

function criarCartaoDeDisciplina(workspace: Workspace, pendentes: number): HTMLElement {
    const coluna = criar("div", "col-sm-6 col-xl-4");
    const cartao = criarBotao("", "turma", () => irPara(workspace.codigo));
    cartao.style.setProperty("--cor", corDe(workspace.codigo));

    const capa = criar("span", "turma-capa caderno");
    capa.append(criar("span", "turma-nome", workspace.nome), criar("span", "turma-professor", workspace.professor));

    const corpo = criar("span", "turma-corpo");
    const taxa = workspace.calcularTaxaConclusao();
    const resumo = criar("span", "turma-resumo");
    resumo.append(
        criar("span", "", pendentes === 1 ? "1 pendente" : `${pendentes} pendentes`),
        criar("span", "", `${taxa}% concluído`)
    );
    corpo.append(resumo, criarBarra(taxa, `Conclusão de ${workspace.nome}`));

    cartao.append(capa, criar("span", "selo turma-selo", workspace.codigo.slice(0, 3)), corpo);
    coluna.appendChild(cartao);
    return coluna;
}

function criarNumero(valor: string, rotulo: string): HTMLElement {
    const linha = criar("div", "numero");
    linha.append(criar("strong", "", valor), criar("span", "", rotulo));
    return linha;
}

function desenharInicio(): void {
    const proximos = dashboard.obterProximosPrazos();
    const atrasadas = dashboard.obterAtividadesAtrasadas();
    const fixados = dashboard.obterLembretesFixados();
    const pendencias = dashboard.contarPendenciasPorDisciplina();
    const workspaces = estudante.listarWorkspaces();

    const hoje = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    const saudacao = criar("header", "saudacao");
    saudacao.append(criar("h1", "", `Olá, ${estudante.nome}`), criar("p", "", `Hoje é ${hoje}.`));

    const paraFazer = criar("section", "card painel");
    const corpoParaFazer = criar("div", "card-body");
    corpoParaFazer.append(
        criarSecao("Atrasadas", atrasadas.length),
        criarPrazos(atrasadas, "atrasadas", "Nada atrasado."),
        criarSecao("Próximos 7 dias", proximos.length),
        criarPrazos(proximos, "pendentes", "Nenhum prazo nos próximos 7 dias.")
    );
    paraFazer.appendChild(corpoParaFazer);

    const produtividade = criar("section", "card painel");
    const corpoProdutividade = criar("div", "card-body");
    const numeros = criar("div", "numeros");
    numeros.append(
        criarNumero(String(dashboard.contarAtividadesConcluidasNaSemana()), "concluídas nesta semana"),
        criarNumero(String(dashboard.contarAtividadesConcluidasNoMes()), "concluídas neste mês")
    );

    const porDisciplina = criar("ul", "pendencias");
    for (const workspace of workspaces) {
        const linha = criar("li");
        linha.style.setProperty("--cor", corDe(workspace.codigo));
        linha.append(criar("span", "bolinha"), criar("span", "flex-grow-1", workspace.nome), criar("strong", "", String(pendencias.get(workspace.nome) ?? 0)));
        porDisciplina.appendChild(linha);
    }

    corpoProdutividade.append(criarSecao("Sua produtividade"), numeros, criar("h3", "subtitulo", "Pendências por disciplina"), porDisciplina);
    produtividade.appendChild(corpoProdutividade);

    const colunas = criar("div", "row g-4");
    const blocoDoPainel = criar("div", "bloco");
    blocoDoPainel.appendChild(colunas);
    const colunaEsquerda = criar("div", "col-lg-7 col-xl-8");
    const colunaDireita = criar("div", "col-lg-5 col-xl-4");
    colunaEsquerda.appendChild(paraFazer);
    colunaDireita.appendChild(produtividade);
    colunas.append(colunaEsquerda, colunaDireita);

    const turmas = criar("div", "row g-4");
    for (const workspace of workspaces) {
        turmas.appendChild(criarCartaoDeDisciplina(workspace, pendencias.get(workspace.nome) ?? 0));
    }

    app.append(
        saudacao,
        criarSecao("Mural de lembretes fixados", fixados.length),
        criarMural(fixados, true, "Nenhum lembrete fixado. Fixe um lembrete para ele aparecer aqui."),
        blocoDoPainel,
        criarSecao("Suas disciplinas", workspaces.length),
        turmas
    );
}

function ordenar(origem: Workspace | Dashboard): ItemAcademico[] {
    if (ordem === "cadastro") {
        return origem.ordenarPorDataCriacao();
    }

    if (ordem === "origem") {
        return origem.ordenarPorOrigem();
    }

    return origem.ordenarPorPrazo();
}

function consultarNoPainel(): ItemAcademico[] {
    const filtrados: Record<string, () => ItemAcademico[]> = {
        tudo: () => dashboard.listarTodosOsItens(),
        pendentes: () => dashboard.listarAtividadesPendentes(),
        concluidas: () => dashboard.listarConcluidos(),
        atrasadas: () => dashboard.obterAtividadesAtrasadas(),
        fixados: () => dashboard.obterLembretesFixados(),
    };

    const doFiltro = filtrados[filtro]?.() ?? [];
    const daBusca = dashboard.buscarPorTexto(busca);
    return doFiltro.filter(item => daBusca.includes(item));
}

function consultar(workspace: Workspace): ItemAcademico[] {
    const filtrados: Record<string, () => ItemAcademico[]> = {
        tudo: () => workspace.listarItens(),
        pendentes: () => workspace.listarAtividadesPendentes(),
        concluidas: () => workspace.listarConcluidos(),
        atrasadas: () => workspace.listarAtrasados(),
        fixados: () => workspace.filtrarLembretesFixados(),
    };

    const doFiltro = filtrados[filtro]?.() ?? [];
    const daBusca = workspace.buscarPorTexto(busca);
    return doFiltro.filter(item => daBusca.includes(item));
}

function desenharResultados(resultados: HTMLElement): void {
    resultados.replaceChildren();

    if (pagina === "atividades") {
        const encontrados = consultarNoPainel();
        const itens = ordenar(dashboard).filter(item => encontrados.includes(item));
        resultados.append(criarSecao("Resultado", itens.length), criarLista(itens, true, "Nada encontrado. Tente outra palavra ou outro filtro."));
        return;
    }

    const workspace = estudante.buscarWorkspacePorCodigo(pagina);

    if (!workspace) {
        return;
    }

    const encontrados = consultar(workspace);
    const itens = ordenar(workspace).filter(item => encontrados.includes(item));
    const semConsulta = filtro === "tudo" && busca.trim() === "";
    const fixados = semConsulta ? workspace.filtrarLembretesFixados() : [];
    const demais = itens.filter(item => !fixados.includes(item));

    if (fixados.length > 0) {
        resultados.append(criarSecao("Fixados no mural", fixados.length), criarMural(fixados, false, ""));
    }

    resultados.append(criarSecao("Atividades e lembretes", demais.length), criarLista(demais, false, "Nada encontrado. Tente outra palavra ou outro filtro."));
}

function desenharConsulta(lugar: HTMLElement): void {
    const resultados = criar("section");
    const barra = criar("div", "barra-busca");

    const grupo = criar("div", "input-group busca");
    const lupa = criar("span", "input-group-text");
    lupa.appendChild(criarIcone("search"));

    const campo = criar("input", "form-control");
    campo.type = "search";
    campo.placeholder = "Buscar no título ou na descrição";
    campo.setAttribute("aria-label", "Buscar no título ou na descrição");
    campo.value = busca;
    campo.addEventListener("input", () => {
        busca = campo.value;
        desenharResultados(resultados);
    });
    grupo.append(lupa, campo);

    const selecao = criar("select", "form-select ordem");
    selecao.setAttribute("aria-label", "Ordenar por");
    selecao.add(new Option("Prazo mais próximo", "prazo"));
    selecao.add(new Option("Data de cadastro", "cadastro"));
    selecao.add(new Option("Origem", "origem"));
    selecao.value = ordem;
    selecao.addEventListener("change", () => {
        ordem = selecao.value;
        desenharResultados(resultados);
    });

    barra.append(grupo, selecao);

    const filtros = criar("div", "filtros");
    filtros.setAttribute("role", "group");
    filtros.setAttribute("aria-label", "Filtrar");
    const opcoes = [
        ["tudo", "Tudo"],
        ["pendentes", "Pendentes"],
        ["concluidas", "Concluídas"],
        ["atrasadas", "Atrasadas"],
        ["fixados", "Lembretes fixados"],
    ] as const;

    for (const [valor, texto] of opcoes) {
        const ativo = valor === filtro;
        const botao = criarBotao(texto, ativo ? "filtro ativo" : "filtro", () => {
            filtro = valor;
            desenhar();
        }, ativo ? "check2" : "");
        botao.setAttribute("aria-pressed", String(ativo));
        filtros.appendChild(botao);
    }

    lugar.append(barra, filtros, resultados);
    desenharResultados(resultados);
}

function criarBanner(titulo: string, linhas: [string, string][]): HTMLElement {
    const banner = criar("header", "banner caderno");
    const informacoes = criar("div", "banner-informacoes");

    for (const [icone, texto] of linhas) {
        const linha = criar("span");
        linha.append(criarIcone(icone), ` ${texto}`);
        informacoes.appendChild(linha);
    }

    banner.append(criar("h1", "", titulo), informacoes);
    return banner;
}

function desenharDisciplina(workspace: Workspace): void {
    app.style.setProperty("--cor", corDe(workspace.codigo));

    const linhas: [string, string][] = [["person", `Prof. ${workspace.professor}`]];
    if (workspace.salaOuLink) {
        linhas.push(["geo-alt", workspace.salaOuLink]);
    }
    if (workspace.horario) {
        linhas.push(["clock", workspace.horario]);
    }

    const pendentes = workspace.listarAtividadesPendentes();
    const proximas = workspace.ordenarPorPrazo().filter(item => pendentes.includes(item)).slice(0, 4);

    const lateral = criar("aside", "col-lg-4 col-xl-3 d-flex flex-column gap-3");

    const cartaoProximas = criar("section", "card painel");
    const corpoProximas = criar("div", "card-body");
    corpoProximas.append(criarSecao("Próximas entregas"), criarPrazos(proximas, "pendentes", "Nenhuma entrega pendente.", false));
    cartaoProximas.appendChild(corpoProximas);

    const cartaoAndamento = criar("section", "card painel");
    const corpoAndamento = criar("div", "card-body");
    const taxa = workspace.calcularTaxaConclusao();
    corpoAndamento.append(
        criarSecao("Andamento"),
        criarNumero(`${taxa}%`, "das atividades concluídas"),
        criarBarra(taxa, `Conclusão de ${workspace.nome}`),
        criar("p", "small text-body-secondary mt-2 mb-0", `${workspace.calcularTotalAtividades()} atividades cadastradas`)
    );
    cartaoAndamento.appendChild(corpoAndamento);

    lateral.append(cartaoProximas, cartaoAndamento);

    const principal = criar("div", "col-lg-8 col-xl-9");
    desenharConsulta(principal);

    const colunas = criar("div", "row g-4");
    colunas.append(lateral, principal);

    app.append(criarBanner(workspace.nome, linhas), colunas);
}

function desenharMenu(): void {
    menu.replaceChildren();

    const adicionar = (lugar: HTMLElement, texto: string, destino: string, marcador: HTMLElement) => {
        const ativo = destino === pagina;
        const botao = criarBotao("", ativo ? "menu-item ativo" : "menu-item", () => irPara(destino));

        if (ativo) {
            botao.setAttribute("aria-current", "page");
        }

        botao.append(marcador, criar("span", "text-truncate", texto));
        lugar.appendChild(botao);
    };

    adicionar(menu, "Início", "inicio", criarIcone("house-door"));
    adicionar(menu, "Todas as atividades", "atividades", criarIcone("list-check"));

    const grupo = criarBotao("Disciplinas", "menu-grupo", () => {
        disciplinasAbertas = !disciplinasAbertas;
        localStorage.setItem("disciplinas-abertas", disciplinasAbertas ? "sim" : "nao");
        desenharMenu();
    });
    grupo.setAttribute("aria-expanded", String(disciplinasAbertas));
    grupo.appendChild(criarIcone("chevron-down seta"));
    menu.appendChild(grupo);

    if (!disciplinasAbertas) {
        return;
    }

    for (const workspace of estudante.listarWorkspaces()) {
        const selo = criar("span", "selo selo-pequeno", workspace.nome.slice(0, 1));
        selo.style.setProperty("--cor", corDe(workspace.codigo));
        adicionar(menu, workspace.nome, workspace.codigo, selo);
    }
}

function mostrarNomeDoTema(): void {
    const escuro = document.documentElement.dataset["bsTheme"] === "dark";
    const texto = escuro ? "Usar tema claro" : "Usar tema escuro";
    botaoDoTema.replaceChildren(criarIcone(escuro ? "sun" : "moon-stars"));
    botaoDoTema.setAttribute("aria-label", texto);
    botaoDoTema.title = texto;
}

function fecharGaveta(): void {
    gaveta.classList.remove("aberta");
    cortina.hidden = true;
    botaoDoMenu.setAttribute("aria-expanded", "false");
}

function desenhar(): void {
    desenharMenu();
    app.style.removeProperty("--cor");
    app.replaceChildren();

    if (pagina === "inicio") {
        tituloDaPagina.textContent = "Início";
        desenharInicio();
        return;
    }

    const workspace = estudante.buscarWorkspacePorCodigo(pagina);

    if (workspace) {
        tituloDaPagina.textContent = workspace.nome;
        desenharDisciplina(workspace);
        return;
    }

    tituloDaPagina.textContent = "Todas as atividades";
    app.appendChild(criarBanner("Todas as atividades", [["collection", "Busque, filtre e ordene os itens de todas as disciplinas"]]));
    desenharConsulta(app);
}

function irPara(destino: string, filtroInicial = "tudo"): void {
    pagina = destino;
    filtro = filtroInicial;
    busca = "";
    fecharGaveta();
    desenhar();
    window.scrollTo({ top: 0 });
}

document.getElementById("novo")?.addEventListener("click", () => {
    const atual = estudante.buscarWorkspacePorCodigo(pagina)?.codigo;
    abrirFormulario(janela, estudante.listarWorkspaces(), atual, acao => executar(acao, "Item adicionado."));
});

botaoDoTema.addEventListener("click", () => {
    const escuro = document.documentElement.dataset["bsTheme"] === "dark";
    document.documentElement.dataset["bsTheme"] = escuro ? "light" : "dark";
    localStorage.setItem("tema", escuro ? "claro" : "escuro");
    mostrarNomeDoTema();
});

botaoDoMenu.addEventListener("click", () => {
    const abrir = !gaveta.classList.contains("aberta");
    gaveta.classList.toggle("aberta", abrir);
    cortina.hidden = !abrir;
    botaoDoMenu.setAttribute("aria-expanded", String(abrir));
});

cortina.addEventListener("click", fecharGaveta);

document.getElementById("restaurar")?.addEventListener("click", () => {
    confirmar("Apagar suas mudanças e voltar aos dados de exemplo?", "Restaurar", () => {
        restaurarDados();
        estudante = carregarEstudante();
        dashboard = new Dashboard(estudante);
        itensAbertos.clear();
        irPara("inicio");
        avisar("Dados de exemplo restaurados.");
    });
});

mostrarNomeDoTema();
desenhar();
