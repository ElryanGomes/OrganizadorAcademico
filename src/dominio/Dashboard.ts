import { Estudante } from "./Estudante.js";
import { ItemAcademico } from "./ItemAcademico.js";

export class Dashboard {
    private readonly _estudante: Estudante;

    constructor(estudante: Estudante) {
        this._estudante = estudante;
    }


    obterProximosPrazos(): ItemAcademico[] {
        throw new Error("Não implementado");
    }

    obterAtividadesAtrasadas(): ItemAcademico[] {
        throw new Error("Não implementado");
    }

    obterLembretesFixados(): ItemAcademico[] {
        throw new Error("Não implementado");
    }

    contarAtividadesConcluidasNaSemana(): number {
        throw new Error("Não implementado");
    }

    contarAtividadesConcluidasNoMes(): number {
        throw new Error("Não implementado");
    }

    contarPendenciasPorDisciplina(): Map<string, number> {
        throw new Error("Não implementado");
    }

}




