import { AtividadePratica } from "./AtividadePratica.js";
import type { ItemAcademicoDTO, TrabalhoEmGrupoDTO } from "./dtos.js";
import type { Tarefa } from "./ItemAcademico.js";

export interface EtapaTrabalho {
    titulo: string;
    responsavel: string;
    entregue: boolean;
}

export class TrabalhoEmGrupo extends AtividadePratica {
    private _colegasDeEquipe: string[];
    private _papelDoAluno: string;
    private _etapas: EtapaTrabalho[];

    constructor(
        titulo: string,
        descricao: string,
        workspaceId: string,
        dataLimite: Date,
        colegasDeEquipe: string[],
        papelDoAluno: string,
        id?: string,
        dataCriacao?: Date,
        dataConclusao?: Date
    ) {
        super(titulo, descricao, workspaceId, dataLimite, "PROFESSOR", id, dataCriacao, undefined, dataConclusao);
        // this._colegasDeEquipe = [...colegasDeEquipe];
        this._colegasDeEquipe = [];
        for (const colega of colegasDeEquipe) { // cria um espelho de cada item de colegasDeEquipe
            this._colegasDeEquipe.push(colega);
        }
        this._papelDoAluno = papelDoAluno;
        this._etapas = [];
    }

    get colegasDeEquipe(): string[] {
        const copiaColegasDeEquipe: string[] = [];
        for (const colega of this._colegasDeEquipe) {
            copiaColegasDeEquipe.push(colega);
        }
        return copiaColegasDeEquipe;
    }

    get papelDoAluno(): string {
        return this._papelDoAluno;
    }

    get etapas(): EtapaTrabalho[] {
        const copiaEtapaTrabalho: EtapaTrabalho[] = [];
        for (const etapa of this._etapas) {
            copiaEtapaTrabalho.push({ titulo: etapa.titulo, responsavel: etapa.responsavel, entregue: etapa.entregue });
        }
        return copiaEtapaTrabalho;
    }

    marcarComoConcluida(): void {
        if (!this.verificarConclusaoTotal()) {
            throw new Error("Todas as etapas devem estar entregues para concluir o trabalho.");
        }

        super.marcarComoConcluida();
    }
    converterParaSalvar(): ItemAcademicoDTO {
        const basicos = this.obterDadosBasicos();

        const dados: TrabalhoEmGrupoDTO = {
            tipo: "TRABALHO_EM_GRUPO",
            id: basicos.id,
            titulo: basicos.titulo,
            descricao: basicos.descricao,
            dataCriacao: basicos.dataCriacao,
            workspaceId: basicos.workspaceId,
            dataLimite: this.formatarData(this.obterDataLimite()),
            concluida: this.estaConcluido(),
            colegasDeEquipe: this.colegasDeEquipe,
            papelDoAluno: this._papelDoAluno,
            etapas: this.etapas
        };

        const dataConclusao = this.dataConclusao;

        if (dataConclusao !== undefined) {
            dados.dataConclusao = this.formatarData(dataConclusao);
        }

        return dados;
    }

    obterCategoria(): string {
        return "Trabalho em Grupo";
    }

    obterDetalhes(): string {
        return `Equipe: ${this._colegasDeEquipe.join(", ")} · Seu papel: ${this._papelDoAluno}`;
    }

    obterTarefas(): Tarefa[] {
        const tarefas: Tarefa[] = [];

        for (const etapa of this._etapas) {
            tarefas.push({ descricao: etapa.titulo, feita: etapa.entregue });
        }

        return tarefas;
    }

    validarCadastro(): void {
        if (this._etapas.length === 0) {
            throw new Error("Informe pelo menos uma etapa.");
        }
    }

    podeSerConcluido(): boolean {
        return !this.estaConcluido() && this.verificarConclusaoTotal();
    }

    obterProgresso(): number {
        return this.calcularProgresso();
    }

    marcarTarefa(descricao: string): void {
        this.marcarEtapaComoEntregue(descricao);
    }

    obterExibicaoFormatada(): string {
        const prazo = this.obterDataLimite().toLocaleDateString("pt-BR");
        const progresso = this.calcularProgresso();

        return `${this.titulo} - Prazo: ${prazo} - Progresso: ${progresso}%`;
    }

    adicionarEtapa(etapa: EtapaTrabalho): void {
        if (etapa.titulo.trim().length === 0) {
            throw new Error("A etapa precisa de um nome.");
        }

        for (const existente of this._etapas) {
            if (existente.titulo === etapa.titulo) {
                throw new Error(`Já existe uma etapa com o nome "${etapa.titulo}".`);
            }
        }

        this._etapas.push({ titulo: etapa.titulo, responsavel: etapa.responsavel, entregue: etapa.entregue });
    }

    marcarEtapaComoEntregue(tituloEtapa: string): void {
        for (const etapa of this._etapas) {
            if (etapa.titulo == tituloEtapa) {
                etapa.entregue = true;
                if (this.verificarConclusaoTotal()) {
                    this.marcarComoConcluida();
                }
                return;
            }
        }
        throw new Error("Etapa não encontrada.");
    }

    calcularProgresso(): number {
        if (this._etapas.length == 0) {
            return 0;
        }
        let entregues = 0;
        for (const etapa of this._etapas) {
            if (etapa.entregue) {
                entregues++;
            }
        }
        return Math.round((entregues / this._etapas.length) * 100);
    }

    verificarConclusaoTotal(): boolean {
        if (this._etapas.length === 0) {
            return false;
        }
        for (const etapa of this._etapas) {
            if (!etapa.entregue) {
                return false;
            }
        }
        return true;
    }
}