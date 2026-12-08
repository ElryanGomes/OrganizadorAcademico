import { Estudante } from "./Estudante.js";
import { ItemAcademico } from "./ItemAcademico.js";

export class Dashboard {
    private readonly _estudante: Estudante;

    constructor(estudante: Estudante) {
        this._estudante = estudante;
    }

    obterLembretesFixados(): ItemAcademico[] {
        const fixados: ItemAcademico[] = [];
        for (const workspace of this._estudante.listarWorkspaces()) {
            for (const lembrete of workspace.filtrarLembretesFixados()) {
                fixados.push(lembrete);
            }
        }
        return fixados;
    }

    obterAtividadesAtrasadas(hoje: Date = new Date()): ItemAcademico[] {
        const atrasadas: ItemAcademico[] = [];
        for (const workspace of this._estudante.listarWorkspaces()) {
            for (const atividade of workspace.listarAtrasados(hoje)) {
                atrasadas.push(atividade);
            }
        }
        return atrasadas;
    }

    contarPendenciasPorDisciplina(): Map<string, number> {
        throw new Error("Método ainda não implementado.");
    }

    obterProximosPrazos(hoje: Date = new Date()): ItemAcademico[] {
        throw new Error("Método ainda não implementado.");
    }

    contarAtividadesConcluidasNaSemana(hoje: Date = new Date()): number {
        throw new Error("Método ainda não implementado.");
    }

    contarAtividadesConcluidasNoMes(hoje: Date = new Date()): number {
        throw new Error("Método ainda não implementado.");
    }
}
