import { AtividadePratica } from "../dominio/AtividadePratica.js";
import type { AtividadePraticaDTO } from "./dtos.js";

export function converterData(data: string): Date {
    const dataConvertida = new Date(`${data}T00:00`);

    if (Number.isNaN(dataConvertida.getTime())) {
        throw new Error(`Data inválida: ${data}`);
    }

    return dataConvertida;
}

export function hidratarAtividade(dto: AtividadePraticaDTO): AtividadePratica {
    let dataConclusao: Date | undefined = undefined;
    if (dto.dataConclusao) {
        dataConclusao = converterData(dto.dataConclusao);
    }

    const atividade = new AtividadePratica(
        dto.titulo,
        dto.descricao,
        dto.workspaceId,
        converterData(dto.dataLimite),
        dto.origem,
        dto.id,
        converterData(dto.dataCriacao),
        dto.linkEntrega,
        dataConclusao
    );

    for (const item of dto.checklist) {
        atividade.adicionarItemChecklist(item);
    }

    return atividade;
}