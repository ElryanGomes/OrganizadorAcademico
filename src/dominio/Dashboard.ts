import { Estudante } from "./Estudante.js";
import { ItemAcademico } from "./ItemAcademico.js";
import { AtividadePratica } from "./AtividadePratica.js";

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
        let totalConcluidas = 0;

        const hoje = new Date();

        const inicioSemana = new Date(hoje);
        inicioSemana.setHours(0, 0, 0, 0);

        const diaSemana = inicioSemana.getDay();

        const diferencaSegunda = diaSemana === 0 ? -6 : 1 - diaSemana;

        inicioSemana.setDate(inicioSemana.getDate() + diferencaSegunda);

        const fimSemana = new Date(inicioSemana);
        fimSemana.setDate(fimSemana.getDate() + 6);
        fimSemana.setHours(23, 59, 59, 999);

        for (const workspace of this._estudante.listarWorkspaces()) {
            for (const item of workspace.listarItens()) {
                if (!item.estaConcluido()) {
                    continue;
                }

                if (item instanceof AtividadePratica) {
                    const dataConclusao = item.dataConclusao;

                    if (
                        dataConclusao !== undefined &&
                        dataConclusao >= inicioSemana &&
                        dataConclusao <= fimSemana
                    ) {
                        totalConcluidas++;
                    }
                }
            }
        }

        return totalConcluidas;
    }

    contarAtividadesConcluidasNoMes(): number {
        throw new Error("Não implementado");
    }

    contarPendenciasPorDisciplina(): Map<string, number> {
        throw new Error("Não implementado");
    }

}




