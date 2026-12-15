import dadosIniciais from "../dados-iniciais.json" with { type: "json"};

import type { DadosIniciaisDTO } from "../dominio/dtos.js";

const tiposValidos = ["ATIVIDADE_PRATICA", "TRABALHO_EM_GRUPO", "LEMBRETE"];

export function validarDados(): DadosIniciaisDTO {
    for (const workspace of dadosIniciais.workspaces) {
        for (const item of workspace.itens) {
            if (!tiposValidos.includes(item.tipo)) {
                throw new Error(`Tipo inválido no item ${item.id}: ${item.tipo}`);
            }
        }
    }

    return dadosIniciais as DadosIniciaisDTO;
}
