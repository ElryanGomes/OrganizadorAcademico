import { Workspace } from "./Workspace.js";

export class Estudante {
    private readonly _nome: string;
    private readonly _workspaces: Workspace[];

    constructor(nome: string) {
        this._nome = nome;
        this._workspaces = [];
    }

    get nome(): string {
        return this._nome;
    }

    adicionarWorkspace(workspace: Workspace): void {
        const novoCodigo = workspace.codigo.trim().toLowerCase();
        const novoNome = workspace.nome.trim().toLowerCase();

        for (const existente of this._workspaces) {
            if (existente.codigo.trim().toLowerCase() === novoCodigo) {
                throw new Error("Já existe uma disciplina com esse código.");
            }
            if (existente.nome.trim().toLowerCase() === novoNome) {
                throw new Error("Já existe uma disciplina com esse nome.");
            }
        }
        this._workspaces.push(workspace);
    }

    buscarWorkspacePorCodigo(codigo: string): Workspace | undefined {
        const codigoBuscado = codigo.trim().toLowerCase();

        for (const workspace of this._workspaces) {
            if (workspace.codigo.trim().toLowerCase() === codigoBuscado) {
                return workspace;
            }
        }
        return undefined;
    }

    removerWorkspace(codigo: string): void {
        const workspace = this.buscarWorkspacePorCodigo(codigo);

        if (workspace === undefined) {
            throw new Error("Disciplina não encontrada.");
        }

        const posicao = this._workspaces.indexOf(workspace);
        this._workspaces.splice(posicao, 1);
    }

    listarWorkspaces(): Workspace[] {
        const copiaWorkspaces: Workspace[] = [];
        for (const workspace of this._workspaces) {
            copiaWorkspaces.push(workspace);
        }
        return copiaWorkspaces;
    }
}
