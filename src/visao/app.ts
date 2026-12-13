import { Dashboard } from "../dominio/Dashboard.js";
import type { ItemAcademico } from "../dominio/ItemAcademico.js";
import { carregarEstudante } from "./armazenamento.js";

const estudante = carregarEstudante();
const dashboard = new Dashboard(estudante);
const app = document.getElementById("app") as HTMLElement;

function mostrarLista(titulo: string, linhas: string[]): void {
    const cabecalho = document.createElement("h2");
    cabecalho.textContent = titulo;
    app.appendChild(cabecalho);

    const lista = document.createElement("ul");

    for (const linha of linhas) {
        const elemento = document.createElement("li");
        elemento.textContent = linha;
        lista.appendChild(elemento);
    }

    app.appendChild(lista);
}

function formatarItens(itens: ItemAcademico[]): string[] {
    const linhas: string[] = [];

    for (const item of itens) {
        linhas.push(`${item.workspaceId}: ${item.obterExibicaoFormatada()}`);
    }

    return linhas;
}

function formatarPendencias(): string[] {
    const linhas: string[] = [];

    for (const [disciplina, quantidade] of dashboard.contarPendenciasPorDisciplina()) {
        linhas.push(`${disciplina}: ${quantidade}`);
    }

    return linhas;
}

function mostrarDashboard(): void {
    mostrarLista("Próximos prazos da semana", formatarItens(dashboard.obterProximosPrazos()));
    mostrarLista("Atividades em atraso", formatarItens(dashboard.obterAtividadesAtrasadas()));
    mostrarLista("Lembretes fixados", formatarItens(dashboard.obterLembretesFixados()));
    mostrarLista("Atividades concluídas", [
        `Na semana: ${dashboard.contarAtividadesConcluidasNaSemana()}`,
        `No mês: ${dashboard.contarAtividadesConcluidasNoMes()}`,
    ]);
    mostrarLista("Pendências por disciplina", formatarPendencias());
}

mostrarDashboard();
