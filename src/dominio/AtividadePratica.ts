import { ItemAcademico } from "./ItemAcademico.js";
import type { ItemAcademicoDTO, AtividadePraticaDTO } from "./dtos.js";
import type { Tarefa } from "./ItemAcademico.js";
export interface ItemChecklist {
    descricao: string;
    feita: boolean;
}


export class AtividadePratica extends ItemAcademico {
    private _dataLimite: Date;
    private _concluida: boolean;
    private _dataConclusao?: Date;
    private _origem: "PROFESSOR" | "AUTOESTUDO";
    private _checklist: ItemChecklist[];
    private _linkEntrega?: string | undefined;

    constructor(
        titulo: string,
        descricao: string,
        workspaceId: string,
        dataLimite: Date,
        origem: "PROFESSOR" | "AUTOESTUDO",
        id?: string,
        dataCriacao?: Date,
        linkEntrega?: string,
        dataConclusao?: Date
    ) {
        super(titulo, descricao, workspaceId, id, dataCriacao);
        if (isNaN(dataLimite.getTime())) {
            throw new Error("A data limite é inválida.");
        }

        this._dataLimite = new Date(dataLimite.getTime());
        this._origem = origem;
        this._linkEntrega = linkEntrega;
        this._checklist = [];

        if (dataConclusao) {
            this._concluida = true;
            this._dataConclusao = new Date(dataConclusao.getTime());
        } else {
            this._concluida = false;
        }
    }

    get linkEntrega(): string | undefined {
        return this._linkEntrega;
    }

    get dataConclusao(): Date | undefined {
        if (this._dataConclusao === undefined) {
            return undefined;
        }

        return new Date(this._dataConclusao.getTime());
    }

    get checklist(): ItemChecklist[] {
        const copiaChecklist: ItemChecklist[] = [];
        for (const item of this._checklist) {
            copiaChecklist.push({ descricao: item.descricao, feita: item.feita });
        }
        return copiaChecklist;
    }

    converterParaSalvar(): ItemAcademicoDTO {
        const basicos = this.obterDadosBasicos();

        const dados: AtividadePraticaDTO = {
            tipo: "ATIVIDADE_PRATICA",
            id: basicos.id,
            titulo: basicos.titulo,
            descricao: basicos.descricao,
            dataCriacao: basicos.dataCriacao,
            workspaceId: basicos.workspaceId,
            dataLimite: this.formatarData(this._dataLimite),
            concluida: this._concluida,
            origem: this._origem,
            checklist: this.checklist
        };

        if (this._dataConclusao !== undefined) {
            dados.dataConclusao = this.formatarData(this._dataConclusao);
        }

        if (this._linkEntrega !== undefined) {
            dados.linkEntrega = this._linkEntrega;
        }

        return dados;
    }

    obterCategoria(): string {
        return "Atividade Prática";
    }

    estaPendente(): boolean {
        return !this._concluida;
    }

    obterExibicaoFormatada(): string {
        const prazo = this._dataLimite.toLocaleDateString("pt-BR");
        return `${this.titulo} - Prazo: ${prazo}`;
    }

    estaConcluido(): boolean {
        return this._concluida;
    }

    estaAtrasado(hoje: Date = new Date()): boolean {
        const fimDoPrazo = new Date(this._dataLimite.getTime());
        fimDoPrazo.setHours(23, 59, 59, 999);

        return !this._concluida && hoje > fimDoPrazo;
    }

    obterDataLimite(): Date {
        return new Date(this._dataLimite.getTime());
    }

    obterLinkEntrega(): string | undefined {
        return this._linkEntrega;
    }

    obterTarefas(): Tarefa[] {
        return this.checklist;
    }

    obterProgresso(): number {
        return this.calcularProgressoChecklist();
    }

    marcarTarefa(descricao: string): void {
        this.marcarItemChecklist({ descricao, feita: true });
    }

    contaComoAtividade(): boolean {
        return true;
    }

    podeSerConcluido(): boolean {
        return !this._concluida;
    }

    concluir(): void {
        this.marcarComoConcluida();
    }

    obterDataConclusao(): Date | undefined {
        return this.dataConclusao;
    }

    obterOrigem(): "PROFESSOR" | "AUTOESTUDO" {
        return this._origem;
    }

    marcarComoConcluida(): void {
        if (this._concluida) {
            return;
        }
        this._concluida = true;
        this._dataConclusao = new Date();
    }

    verificarSeAtrasada(hoje: Date = new Date()): boolean {
        return this.estaAtrasado(hoje);
    }

    calcularDiasRestantes(hoje: Date = new Date()): number {
        const umDia = 1000 * 60 * 60 * 24;
        const diferenca = this._dataLimite.getTime() - hoje.getTime();
        return Math.ceil(diferenca / umDia);
    }

    adicionarItemChecklist(item: ItemChecklist): void {
        this._checklist.push({ descricao: item.descricao, feita: item.feita });
    }

    marcarItemChecklist(item: ItemChecklist): void {
        for (const itemDaLista of this._checklist) {
            if (itemDaLista.descricao === item.descricao) {
                itemDaLista.feita = true;
                return;
            }
        }
        throw new Error("Item não encontrado no checklist.");
    }

    calcularProgressoChecklist(): number {
        if (this._checklist.length === 0) {
            return 0;
        }
        let feitos = 0;
        for (const item of this._checklist) {
            if (item.feita) {
                feitos++;
            }
        }
        return Math.round((feitos / this._checklist.length) * 100);
    }

}
