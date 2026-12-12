import { Estudante } from "./Estudante.js";
import { ItemAcademico } from "./ItemAcademico.js";

export class Dashboard {
    private readonly _estudante: Estudante;

    constructor(estudante: Estudante) {
        this._estudante = estudante;
    }


    obterProximosPrazos(): ItemAcademico[] {
        const proximosPrazos: ItemAcademico[] = [];

        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);

        const limite = new Date(hoje);
        limite.setDate(limite.getDate() + 7);

        for (const workspace of this._estudante.listarWorkspaces()) {
            for (const item of workspace.listarItens()) {
                const dataLimite = item.obterDataLimite();

                if (dataLimite === undefined || item.estaConcluido()) {
                    continue;
                }

                const dataLimiteSemHorario = new Date(
                    dataLimite.getFullYear(),
                    dataLimite.getMonth(),
                    dataLimite.getDate()
                );

                if (dataLimiteSemHorario >= hoje && dataLimiteSemHorario <= limite) {
                    proximosPrazos.push(item);
                }
            }
        }

        return proximosPrazos;
    }

    obterAtividadesAtrasadas(): ItemAcademico[] {
        const atividadesAtrasadas: ItemAcademico[] = [];

    const hoje = new Date();

    for (const workspace of this._estudante.listarWorkspaces()) {
        const itensAtrasados = workspace.listarAtrasados(hoje);

        for (const item of itensAtrasados) {
            atividadesAtrasadas.push(item);
        }
    }

    return atividadesAtrasadas;
    }

    obterLembretesFixados(): ItemAcademico[] {
        const lembretesFixados: ItemAcademico[] = [];

        for (const workspace of this._estudante.listarWorkspaces()) {
            const lembretesDoWorkspace = workspace.filtrarLembretesFixados();

            for (const lembrete of lembretesDoWorkspace) {
                lembretesFixados.push(lembrete);
            }
        }

        return lembretesFixados;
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
