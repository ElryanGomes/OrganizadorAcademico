import { AtividadePratica } from "../dominio/AtividadePratica.js";
import { TrabalhoEmGrupo } from "../dominio/TrabalhoEmGrupo.js";
import { Lembrete } from "../dominio/Lembrete.js";
import type { AtividadePraticaDTO, TrabalhoEmGrupoDTO, LembreteDTO } from "./dtos.js";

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

export function hidratarTrabalho(dto: TrabalhoEmGrupoDTO): TrabalhoEmGrupo {
    let dataConclusao: Date | undefined = undefined;
    if (dto.dataConclusao) {
        dataConclusao = converterData(dto.dataConclusao);
    }

    const trabalho = new TrabalhoEmGrupo(
        dto.titulo,
        dto.descricao,
        dto.workspaceId,
        converterData(dto.dataLimite),
        dto.colegasDeEquipe,
        dto.papelDoAluno,
        dto.id,
        converterData(dto.dataCriacao),
        dataConclusao
    );

    for (const etapa of dto.etapas) {
        trabalho.adicionarEtapa(etapa);
    }

    return trabalho;
}

export function hidratarLembrete(dto: LembreteDTO): Lembrete {
    let dataAviso: Date | undefined = undefined;
    if (dto.dataAviso) {
        dataAviso = converterData(dto.dataAviso);
    }

    return new Lembrete(
        dto.titulo,
        dto.descricao,
        dto.workspaceId,
        dto.etiqueta,
        dataAviso,
        dto.id,
        converterData(dto.dataCriacao),
        dto.fixado,
        dto.arquivado
    );
}