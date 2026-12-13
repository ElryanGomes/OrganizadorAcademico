import type { AtividadePratica } from "./AtividadePratica.js";
import type { TrabalhoEmGrupo } from "./TrabalhoEmGrupo.js";
import type { Lembrete } from "./Lembrete.js";

// uma função para cada tipo de item; quem escolhe qual usar é o próprio item
export interface ConversorDeItem<Resultado> {
    atividade(atividade: AtividadePratica): Resultado;
    trabalho(trabalho: TrabalhoEmGrupo): Resultado;
    lembrete(lembrete: Lembrete): Resultado;
}
