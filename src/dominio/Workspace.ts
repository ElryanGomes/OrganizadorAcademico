import { ItemAcademico } from "./ItemAcademico.js";

export class Workspace {
    private readonly _codigo: string;
    private readonly _nome: string;
    private readonly _professor: string;
    private readonly _salaOuLink: string | undefined;
    private readonly _horario: string | undefined;
    private readonly _itens: ItemAcademico[];

    constructor(codigo: string, nome: string, professor: string, salaOuLink?: string, horario?: string) {
        this.validarTextoObrigatorio(codigo, "código");
        this.validarTextoObrigatorio(nome, "nome");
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
        if (valor.trim().length === 0) {
            throw new Error(`O campo ${campo} é obrigatório.`);
        }
    }

    adicionarItem(item: ItemAcademico): void {
        if (item.workspaceId != this._codigo) {
            throw new Error("O item não pertence a este Workspace.");
        }

        if (this.buscarItemPorId(item.id)) {
            throw new Error("Já existe um item com esse ID neste Workspace.")
        }

        item.validarCadastro();

        this._itens.push(item);

    }

    buscarItemPorId(id: string): ItemAcademico | undefined {
        return this._itens.find(item => item.id == id);
    }

    removerItem(id: string): void {
        const indice = this._itens.findIndex(item => item.id == id);

        if (indice == -1) {
            throw new Error("Item não encontrado neste Workspace.");
        }

        this._itens.splice(indice, 1);
    }

    listarItens(): ItemAcademico[] {
        return [...this._itens];   //retornar uma cópia e evita as alterações diretas no array interno. 

        //return this._itens;  //retorna o próprio array interno

    }

    listarPendentes(): ItemAcademico[] {
        return this._itens.filter(item => item.estaPendente());
    }

    listarAtividadesPendentes(): ItemAcademico[] {
        return this.listarPendentes().filter(item => item.contaComoAtividade());
    }

    listarConcluidos(): ItemAcademico[] {
        return this._itens.filter(item => item.estaConcluido());
    }

    listarAtrasados(hoje: Date = new Date()): ItemAcademico[] {
        return this._itens.filter(item => item.estaAtrasado(hoje));
    }

    calcularTotalAtividades(): number {
        return this._itens.filter(item => item.contaComoAtividade()).length;
    }

    calcularTaxaConclusao(): number {
        const total = this.calcularTotalAtividades();
        if (total === 0) {
            return 0;
        }
        return Math.round((this.listarConcluidos().length / total) * 100);
    }

    buscarPorTexto(texto: string): ItemAcademico[] {
        const palavraBuscada = texto.trim().toLowerCase();

        if (palavraBuscada.length === 0) {
            return this.listarItens();
        }

        return this._itens.filter(item =>
            item.titulo.toLowerCase().includes(palavraBuscada) ||
            item.descricao.toLowerCase().includes(palavraBuscada)
        );
    }

    filtrarLembretesFixados(): ItemAcademico[] {
        return this._itens.filter(item => item.estaFixado());
    }

    ordenarPorPrazo(): ItemAcademico[] {
        const copia = this.listarItens();

        copia.sort((a, b) => {
            const prazoA = a.obterDataLimite();
            const prazoB = b.obterDataLimite();

            if (prazoA && prazoB) {
                return prazoA.getTime() - prazoB.getTime();
            }
            if (prazoA) {
                return -1;
            }
            if (prazoB) {
                return 1;
            }
            return 0;
        });

        return copia;
    }

    ordenarPorDataCriacao(): ItemAcademico[] {
        const copia = this.listarItens();

        copia.sort((a, b) => {
            return a.dataCriacao.getTime() - b.dataCriacao.getTime();
        });

        return copia;
    }

    ordenarPorOrigem(): ItemAcademico[] {
        const demandasDoProfessor = this._itens.filter(item => item.obterOrigem() === "PROFESSOR");
        const metasDeAutoestudo = this._itens.filter(item => item.obterOrigem() === "AUTOESTUDO");
        const itensSemOrigem = this._itens.filter(item => item.obterOrigem() === undefined);

        return demandasDoProfessor.concat(metasDeAutoestudo, itensSemOrigem);
    }
}
