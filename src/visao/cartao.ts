import type { ItemAcademico } from "../dominio/ItemAcademico.js";
import { criar, criarBarra, criarBotao, criarIcone, formatarData } from "./elementos.js";

export interface AcoesDoCartao {
    marcarTarefa: (item: ItemAcademico, descricao: string) => void;
    concluir: (item: ItemAcademico) => void;
    alternarFixacao: (item: ItemAcademico) => void;
    remover: (item: ItemAcademico) => void;
    abrirNaDisciplina: (item: ItemAcademico) => void;
    lembrarAbertura: (item: ItemAcademico, aberto: boolean) => void;
}

function escolherIcone(item: ItemAcademico): string {
    if (item.estaConcluido()) {
        return "check-circle-fill";
    }

    if (item.estaAtrasado()) {
        return "exclamation-circle-fill";
    }

    if (item.estaFixado()) {
        return "pin-angle-fill";
    }

    return "journal-text";
}

function descreverData(item: ItemAcademico): string {
    const prazo = item.obterDataLimite();
    if (prazo) {
        return `Prazo: ${formatarData(prazo)}`;
    }

    const dataAviso = item.obterDataAviso();
    if (dataAviso) {
        return `Aviso: ${formatarData(dataAviso)}`;
    }

    return "Sem data";
}

function criarSituacao(item: ItemAcademico): HTMLElement {
    const situacao = criar("span", "item-situacao");

    if (item.estaAtrasado()) {
        situacao.appendChild(criar("span", "badge text-bg-danger", "Atrasada"));
    }

    if (item.estaConcluido()) {
        situacao.appendChild(criar("span", "badge text-bg-success", "Concluída"));
    }

    if (item.estaFixado()) {
        situacao.appendChild(criar("span", "badge text-bg-primary", "Fixado"));
    }

    return situacao;
}

function criarEtiquetas(item: ItemAcademico): HTMLElement | undefined {
    const etiquetas = criar("div", "d-flex flex-wrap gap-2");

    const origem = item.obterOrigem();
    if (origem) {
        etiquetas.appendChild(criar("span", "badge rounded-pill etiqueta", origem === "PROFESSOR" ? "Passada pelo professor" : "Autoestudo"));
    }

    const etiqueta = item.obterEtiqueta();
    if (etiqueta) {
        etiquetas.appendChild(criar("span", "badge rounded-pill etiqueta etiqueta-aviso", etiqueta));
    }

    return etiquetas.childElementCount > 0 ? etiquetas : undefined;
}

function criarTarefas(item: ItemAcademico, acoes: AcoesDoCartao): HTMLElement | undefined {
    const tarefas = item.obterTarefas();

    if (tarefas.length === 0) {
        return undefined;
    }

    const bloco = criar("div", "item-tarefas");
    const topo = criar("div", "d-flex justify-content-between small text-body-secondary mb-1");
    topo.append(criar("span", "", "Progresso"), criar("span", "", `${item.obterProgresso()}%`));
    bloco.append(topo, criarBarra(item.obterProgresso(), `Progresso de ${item.titulo}`));

    for (const tarefa of tarefas) {
        const linha = criar("label", "form-check item-tarefa");
        const caixa = criar("input", "form-check-input");
        caixa.type = "checkbox";
        caixa.checked = tarefa.feita;
        caixa.disabled = tarefa.feita;
        caixa.addEventListener("change", () => acoes.marcarTarefa(item, tarefa.descricao));
        linha.append(caixa, criar("span", "form-check-label", tarefa.descricao));
        bloco.appendChild(linha);
    }

    return bloco;
}

function criarAcoes(item: ItemAcademico, acoes: AcoesDoCartao): HTMLElement {
    const barra = criar("div", "item-acoes");

    if (item.podeSerConcluido()) {
        barra.appendChild(criarBotao("Concluir", "btn btn-primary btn-sm", () => acoes.concluir(item), "check-lg"));
    }

    if (item.podeSerFixado()) {
        const texto = item.estaFixado() ? "Desafixar" : "Fixar no mural";
        barra.appendChild(criarBotao(texto, "btn btn-outline-primary btn-sm", () => acoes.alternarFixacao(item), "pin-angle"));
    }

    barra.appendChild(criarBotao("Excluir", "btn btn-link btn-sm link-danger text-decoration-none ms-auto", () => acoes.remover(item), "trash3"));
    return barra;
}

export function criarCartao(item: ItemAcademico, disciplina: string, aberto: boolean, acoes: AcoesDoCartao): HTMLElement {
    const cartao = criar("details", "item");
    cartao.open = aberto;
    cartao.classList.toggle("atrasado", item.estaAtrasado());
    cartao.classList.toggle("concluido", item.estaConcluido());
    cartao.addEventListener("toggle", () => acoes.lembrarAbertura(item, cartao.open));

    const resumo = criar("summary", "item-resumo");
    const icone = criar("span", "item-icone");
    icone.appendChild(criarIcone(escolherIcone(item)));

    const textos = criar("span", "item-textos");
    const subtitulo = criar("span", "item-subtitulo");
    subtitulo.appendChild(criar("span", "", item.obterCategoria()));
    if (disciplina) {
        subtitulo.appendChild(criar("span", "", disciplina));
    }
    textos.append(criar("span", "item-titulo", item.titulo), subtitulo);

    const lado = criar("span", "item-lado");
    lado.append(criar("span", "item-data", descreverData(item)), criarSituacao(item));

    resumo.append(icone, textos, lado, criarIcone("chevron-down item-seta"));

    const corpo = criar("div", "item-corpo");
    const etiquetas = criarEtiquetas(item);
    if (etiquetas) {
        corpo.appendChild(etiquetas);
    }

    if (item.descricao) {
        corpo.appendChild(criar("p", "item-descricao", item.descricao));
    }

    if (item.obterDetalhes()) {
        corpo.appendChild(criar("p", "small text-body-secondary", item.obterDetalhes()));
    }

    const link = item.obterLinkEntrega();
    if (link && /^https?:\/\//i.test(link)) {
        const ancora = criar("a", "link-primary small", "Abrir link de entrega ");
        ancora.href = link;
        ancora.target = "_blank";
        ancora.rel = "noopener noreferrer";
        ancora.appendChild(criarIcone("box-arrow-up-right"));
        corpo.appendChild(ancora);
    }

    const tarefas = criarTarefas(item, acoes);
    if (tarefas) {
        corpo.appendChild(tarefas);
    }

    corpo.appendChild(criarAcoes(item, acoes));
    cartao.append(resumo, corpo);
    return cartao;
}

export function criarAviso(item: ItemAcademico, disciplina: string, acoes: AcoesDoCartao): HTMLElement {
    const aviso = criar("article", "card aviso-fixado h-100");
    const corpo = criar("div", "card-body d-flex flex-column gap-2");

    if (disciplina) {
        const topo = criar("div", "d-flex align-items-center gap-2");
        const selo = criar("span", "selo", item.workspaceId.slice(0, 3));
        const origem = criar("div", "lh-sm min-w-0");
        origem.append(criar("div", "fw-medium text-truncate", disciplina), criar("div", "small text-body-secondary", descreverData(item)));
        topo.append(selo, origem);
        corpo.appendChild(topo);
    } else {
        corpo.appendChild(criar("div", "small text-body-secondary", descreverData(item)));
    }

    const etiqueta = item.obterEtiqueta();
    if (etiqueta) {
        corpo.appendChild(criar("span", "badge rounded-pill etiqueta etiqueta-aviso align-self-start", etiqueta));
    }

    corpo.appendChild(criar("h3", "aviso-titulo", item.titulo));

    if (item.descricao) {
        corpo.appendChild(criar("p", "small text-body-secondary mb-0", item.descricao));
    }

    const rodape = criar("div", "d-flex gap-2 mt-auto pt-2");
    if (disciplina) {
        rodape.appendChild(criarBotao("Ver na disciplina", "btn btn-link btn-sm px-0 text-decoration-none", () => acoes.abrirNaDisciplina(item)));
    }

    if (item.podeSerFixado()) {
        rodape.appendChild(criarBotao("Desafixar", "btn btn-link btn-sm link-secondary text-decoration-none ms-auto", () => acoes.alternarFixacao(item), "pin-angle"));
    }

    corpo.appendChild(rodape);

    aviso.appendChild(corpo);
    return aviso;
}
