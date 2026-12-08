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
}
