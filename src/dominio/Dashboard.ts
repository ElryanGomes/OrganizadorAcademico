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

        proximosPrazos.sort((primeiro, segundo) => {
            const prazoPrimeiro = primeiro.obterDataLimite()?.getTime() ?? 0;
            const prazoSegundo = segundo.obterDataLimite()?.getTime() ?? 0;

            return prazoPrimeiro - prazoSegundo;
        });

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

                const dataConclusao = item.obterDataConclusao();

                if (
                    dataConclusao !== undefined &&
                    dataConclusao >= inicioSemana &&
                    dataConclusao <= fimSemana
                ) {
                    totalConcluidas++;
                }
            }
        }

        return totalConcluidas;
    }

    contarAtividadesConcluidasNoMes(): number {
        let totalConcluidas = 0;

        const hoje = new Date();

        const inicioMes = new Date(
            hoje.getFullYear(),
            hoje.getMonth(),
            1
        );

        const fimMes = new Date(
            hoje.getFullYear(),
            hoje.getMonth() + 1,
            0
        );

        fimMes.setHours(23, 59, 59, 999);

        for (const workspace of this._estudante.listarWorkspaces()) {
            for (const item of workspace.listarItens()) {
                if (!item.estaConcluido()) {
                    continue;
                }

                const dataConclusao = item.obterDataConclusao();

                if (
                    dataConclusao !== undefined &&
                    dataConclusao >= inicioMes &&
                    dataConclusao <= fimMes
                ) {
                    totalConcluidas++;
                }
            }
        }

        return totalConcluidas;
    }

    listarTodosOsItens(): ItemAcademico[] {
        const todosOsItens: ItemAcademico[] = [];

        for (const workspace of this._estudante.listarWorkspaces()) {
            for (const item of workspace.listarItens()) {
                todosOsItens.push(item);
            }
        }

        return todosOsItens;
    }

    listarAtividadesPendentes(): ItemAcademico[] {
        const pendentes: ItemAcademico[] = [];

        for (const workspace of this._estudante.listarWorkspaces()) {
            for (const item of workspace.listarAtividadesPendentes()) {
                pendentes.push(item);
            }
        }

        return pendentes;
    }

    listarConcluidos(): ItemAcademico[] {
        const concluidos: ItemAcademico[] = [];

        for (const workspace of this._estudante.listarWorkspaces()) {
            for (const item of workspace.listarConcluidos()) {
                concluidos.push(item);
            }
        }

        return concluidos;
    }

    buscarPorTexto(texto: string): ItemAcademico[] {
        const encontrados: ItemAcademico[] = [];

        for (const workspace of this._estudante.listarWorkspaces()) {
            for (const item of workspace.buscarPorTexto(texto)) {
                encontrados.push(item);
            }
        }

        return encontrados;
    }

    ordenarPorPrazo(): ItemAcademico[] {
        const semPrazo = Number.MAX_SAFE_INTEGER;

        return this.listarTodosOsItens().sort((primeiro, segundo) => {
            const prazoPrimeiro = primeiro.obterDataLimite()?.getTime() ?? semPrazo;
            const prazoSegundo = segundo.obterDataLimite()?.getTime() ?? semPrazo;

            return prazoPrimeiro - prazoSegundo;
        });
    }

    ordenarPorDataCriacao(): ItemAcademico[] {
        return this.listarTodosOsItens().sort((primeiro, segundo) => {
            return primeiro.dataCriacao.getTime() - segundo.dataCriacao.getTime();
        });
    }

    ordenarPorOrigem(): ItemAcademico[] {
        const itens = this.listarTodosOsItens();

        const doProfessor = itens.filter(item => item.obterOrigem() === "PROFESSOR");
        const deAutoestudo = itens.filter(item => item.obterOrigem() === "AUTOESTUDO");
        const semOrigem = itens.filter(item => item.obterOrigem() === undefined);

        return doProfessor.concat(deAutoestudo, semOrigem);
    }

    contarPendenciasPorDisciplina(): Map<string, number> {
        const pendenciasPorDisciplina = new Map<string, number>();

        for (const workspace of this._estudante.listarWorkspaces()) {
            const quantidadePendencias = workspace.listarAtividadesPendentes().length;

            pendenciasPorDisciplina.set(workspace.nome, quantidadePendencias);
        }

        return pendenciasPorDisciplina;
    }

}
