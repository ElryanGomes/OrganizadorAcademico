import type { ItemAcademico } from "../dominio/ItemAcademico.js";
import { criar, criarBarra, criarBotao } from "./elementos.js";

export interface AcoesDoCartao {
    marcarTarefa: (item: ItemAcademico, descricao: string) => void;
    concluir: (item: ItemAcademico) => void;
    alternarFixacao: (item: ItemAcademico) => void;
    remover: (item: ItemAcademico) => void;
}

function formatarData(data: Date): string {
    return data.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

function criarEtiquetas(item: ItemAcademico, disciplina: string): HTMLElement {
    const etiquetas = criar("div", "etiquetas");
    const adicionar = (texto: string, classe = "") => etiquetas.appendChild(criar("span", `etiqueta ${classe}`, texto));

    adicionar(item.obterCategoria());

    if (disciplina) {
        adicionar(disciplina);
    }

    const etiqueta = item.obterEtiqueta();
    if (etiqueta) {
        adicionar(etiqueta, "aviso");
    }

    const origem = item.obterOrigem();
    if (origem) {
        adicionar(origem === "PROFESSOR" ? "Professor" : "Autoestudo");
    }

    const prazo = item.obterDataLimite();
    if (prazo) {
        adicionar(`Prazo: ${formatarData(prazo)}`);
    }

    const dataAviso = item.obterDataAviso();
    if (dataAviso) {
        adicionar(`Aviso: ${formatarData(dataAviso)}`);
    }

    if (item.estaAtrasado()) {
        adicionar("Atrasada", "atraso");
    }

    if (item.estaConcluido()) {
        adicionar("✓ Concluída", "feito");
    }

    return etiquetas;
}

export function criarCartao(item: ItemAcademico, disciplina: string, acoes: AcoesDoCartao): HTMLElement {
    const cartao = criar("article", "cartao");
    cartao.classList.toggle("atrasado", item.estaAtrasado());
    cartao.classList.toggle("concluido", item.estaConcluido());

    cartao.append(criarEtiquetas(item, disciplina), criar("h3", "", item.titulo));

    if (item.descricao) {
        cartao.appendChild(criar("p", "", item.descricao));
    }

    if (item.obterDetalhes()) {
        cartao.appendChild(criar("p", "", item.obterDetalhes()));
    }

    // só vira link se for um endereço da web
    const link = item.obterLinkEntrega();
    if (link && /^https?:\/\//i.test(link)) {
        const ancora = criar("a", "", "Abrir link de entrega ↗");
        ancora.href = link;
        ancora.target = "_blank";
        ancora.rel = "noopener noreferrer";
        cartao.appendChild(ancora);
    }

    const tarefas = item.obterTarefas();

    if (tarefas.length > 0) {
        cartao.appendChild(criarBarra(item.obterProgresso()));

        for (const tarefa of tarefas) {
            const linha = criar("label", "tarefa");
            const caixa = criar("input");
            caixa.type = "checkbox";
            caixa.checked = tarefa.feita;
            caixa.disabled = tarefa.feita;
            caixa.addEventListener("change", () => acoes.marcarTarefa(item, tarefa.descricao));
            linha.append(caixa, criar("span", "", tarefa.descricao));
            cartao.appendChild(linha);
        }
    }

    const botoes = criar("div", "acoes");

    // quem tem prazo é atividade; quem não tem é lembrete
    if (item.obterDataLimite() === undefined) {
        const texto = item.estaFixado() ? "Desafixar" : "📌 Fixar";
        botoes.appendChild(criarBotao(texto, "botao", () => acoes.alternarFixacao(item)));
    } else if (!item.estaConcluido()) {
        botoes.appendChild(criarBotao("✓ Concluir", "botao principal", () => acoes.concluir(item)));
    }

    botoes.appendChild(criarBotao("Excluir", "botao perigo", () => acoes.remover(item)));
    cartao.appendChild(botoes);

    return cartao;
}
