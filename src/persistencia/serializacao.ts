
import { Estudante } from "../dominio/Estudante.js";
import { Workspace } from "../dominio/Workspace.js";

import type {
    EstudanteDTO,
    WorkspaceDTO
} from "../dominio/dtos.js";

function serializarWorkspace(
    workspace: Workspace
): WorkspaceDTO {

    return {
        // Dados básicos do Workspace.
        codigo: workspace.codigo,
        nome: workspace.nome,
        professor: workspace.professor,

        // Dados opcionais do Workspace.
        // O spread (...) inclui a propriedade somente se ela existir.
        ...(workspace.salaOuLink !== undefined
            ? { salaOuLink: workspace.salaOuLink }
            : {}),

        ...(workspace.horario !== undefined
            ? { horario: workspace.horario }
            : {}),

        // Obtém os itens acadêmicos do Workspace.
        // O map percorre cada item e transforma o objeto de domínio
        // no DTO correspondente, chamando converterParaSalvar() no próprio item.
        itens: workspace.listarItens().map(
            (item) => item.converterParaSalvar()
        )
    };
}


export function serializarEstudante(
    estudante: Estudante
): EstudanteDTO {

    return {
        nome: estudante.nome,

        // Obtém todos os Workspaces do estudante.
        // O map percorre cada Workspace e o converte para DTO.
        // Para isso, utiliza a função serializarWorkspace() que criamos.
        workspaces: estudante.listarWorkspaces().map(
            (workspace) => serializarWorkspace(workspace)
        )
    };
}