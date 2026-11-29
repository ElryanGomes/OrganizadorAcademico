import { ItemAcademico } from "./ItemAcademico.js";

export class Workspace {
    private readonly _codigo: string;
    private readonly _nome: string;
    private readonly _professor: string;
    private readonly _salaOuLink: string | undefined;
    private readonly _horario: string | undefined;
    private readonly _itens: ItemAcademico[];

    constructor(codigo: string, nome: string, professor: string, salaOuLink?: string, horario?: string) {
        this._codigo = codigo;
        this._nome = nome;
        this._professor = professor;
        this._salaOuLink = salaOuLink;
        this._horario = horario;
        this._itens = [];
    }

    get codigo(): string {
        return this._codigo;
    }
    get nome(): string {
        return this._nome;
    }
    get professor(): string {
        return this._professor;
    }
    get salaOuLink(): string | undefined {
        return this._salaOuLink;
    }
    get horario(): string | undefined {
        return this._horario;
    }

    private validarTextoObrigatorio(valor: string, campo: string): void {
        throw new Error("Não implementado: validarTextoObrigatorio");
    }

    adicionarItem(item: ItemAcademico): void {
        throw new Error("Não implementado: adicionarItem");
    }

    buscarItemPorId(id: string): ItemAcademico | undefined {
        throw new Error("Não implementado: buscarItemPorId");
    }

    removerItem(id: string): void {
        throw new Error("Não implementado: removerItem");
    }

    listarItens(): ItemAcademico[] {
        throw new Error("Não implementado: listarItens");
    }

    listarPendentes(): ItemAcademico[] {
        return this._itens.filter(item => item.estaPendente());
    }

    listarConcluidos(): ItemAcademico[] {
        return this._itens.filter(item => item.estaConcluido());
    }

    listarAtrasados(hoje: Date = new Date()): ItemAcademico[] {
        return this._itens.filter(item => item.estaAtrasado(hoje));
    }

    calcularTotalAtividades(): number {
        return this._itens.filter(item => item.obterDataLimite() !== undefined).length;
    }

    calcularTaxaConclusao(): number {
        const total = this.calcularTotalAtividades();
        if (total === 0) {
            return 0;
        }
        return (this.listarConcluidos().length / total) * 100;
    }

    buscarPorTexto(texto: string): ItemAcademico[] {
        throw new Error("Não implementado: buscarPorTexto");
    }

    filtrarLembretesFixados(): ItemAcademico[] {
        throw new Error("Não implementado: filtrarLembretesFixados");
    }

    ordenarPorPrazo(): ItemAcademico[] {
        throw new Error("Não implementado: ordenarPorPrazo");
    }

    ordenarPorDataCriacao(): ItemAcademico[] {
        throw new Error("Não implementado: ordenarPorDataCriacao");
    }

    ordenarPorOrigem(): ItemAcademico[] {
        throw new Error("Não implementado: ordenarPorOrigem");
    }
}
