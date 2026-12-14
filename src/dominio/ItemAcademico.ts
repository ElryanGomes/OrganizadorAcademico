import type { ItemAcademicoBaseDTO, ItemAcademicoDTO } from "../persistencia/dtos.js";

export interface Tarefa {
    descricao: string;
    feita: boolean;
}

export abstract class ItemAcademico {
    protected readonly _id: string;
    protected readonly _titulo: string;
    protected readonly _descricao: string;
    protected readonly _dataCriacao: Date;
    protected readonly _workspaceId: string;

    constructor(titulo: string, descricao: string, workspaceId: string, id?: string, dataCriacao?: Date) {
        this.validarTitulo(titulo);
        this.validarDescricao(descricao);

        this._id = id ?? crypto.randomUUID(); // usa o da esquerda se tiver valor, se nao usa o da direita
        this._titulo = titulo.trim();
        this._descricao = descricao;
        this._dataCriacao = new Date((dataCriacao ?? new Date()).getTime()); // usa o da esquerda se tiver valor, se nao usa o da direita
        this._workspaceId = workspaceId;
    }

    get id(): string {
        return this._id;
    }
    get titulo(): string {
        return this._titulo;
    }
    get descricao(): string {
        return this._descricao;
    }
    get dataCriacao(): Date {
        return new Date(this._dataCriacao.getTime());
    }
    get workspaceId(): string {
        return this._workspaceId;
    }

    protected validarTitulo(titulo: string): void {
        if (titulo.trim().length === 0) {
            throw new Error("O título não pode ser vazio.");
        }
    }
    protected validarDescricao(descricao: string): void {
        if (descricao.length > 500) {
            throw new Error("A descrição não pode ter mais de 500 caracteres.");
        }
    }

    abstract obterCategoria(): string;
    abstract estaPendente(): boolean;
    abstract obterExibicaoFormatada(): string;
    abstract paraDados(): ItemAcademicoDTO;

    protected obterDadosBasicos(): ItemAcademicoBaseDTO {
        return {
            id: this._id,
            titulo: this._titulo,
            descricao: this._descricao,
            dataCriacao: this.formatarData(this._dataCriacao),
            workspaceId: this._workspaceId
        };
    }

    protected formatarData(data: Date): string {
        const ano = data.getFullYear();
        const mes = String(data.getMonth() + 1).padStart(2, "0");
        const dia = String(data.getDate()).padStart(2, "0");

        return `${ano}-${mes}-${dia}`;
    }

    obterResumo(): string {
        return `${this.obterCategoria()}: ${this._titulo}`;
    }

    estaConcluido(): boolean {
        return false;
    }
    estaAtrasado(_hoje: Date = new Date()): boolean {
        return false;
    }
    estaFixado(): boolean {
        return false;
    }
    obterDataLimite(): Date | undefined {
        return undefined;
    }
    obterDataConclusao(): Date | undefined {
        return undefined;
    }
    obterOrigem(): "PROFESSOR" | "AUTOESTUDO" | undefined {
        return undefined;
    }
    obterDetalhes(): string {
        return "";
    }
    obterEtiqueta(): string | undefined {
        return undefined;
    }
    obterDataAviso(): Date | undefined {
        return undefined;
    }
    obterLinkEntrega(): string | undefined {
        return undefined;
    }
    obterTarefas(): Tarefa[] {
        return [];
    }
    obterProgresso(): number {
        return 0;
    }
    podeSerConcluido(): boolean {
        return false;
    }
    contaComoAtividade(): boolean {
        return false;
    }
    podeSerFixado(): boolean {
        return false;
    }
    validarCadastro(): void {}
    marcarTarefa(_descricao: string): void {
        throw new Error("Este item não tem tarefas.");
    }
    concluir(): void {
        throw new Error("Este item não pode ser concluído.");
    }
    alternarFixacao(): void {
        throw new Error("Este item não pode ser fixado.");
    }
}
