export function criar<Nome extends keyof HTMLElementTagNameMap>(
    nome: Nome,
    classe = "",
    texto = ""
): HTMLElementTagNameMap[Nome] {
    const elemento = document.createElement(nome);
    elemento.className = classe;
    elemento.textContent = texto;
    return elemento;
}

export function criarBotao(texto: string, classe: string, aoClicar: () => void): HTMLButtonElement {
    const botao = criar("button", classe, texto);
    botao.type = "button";
    botao.addEventListener("click", aoClicar);
    return botao;
}

export function criarBarra(porcentagem: number): HTMLElement {
    const barra = criar("div", "barra");
    const preenchimento = criar("div");
    preenchimento.style.width = `${porcentagem}%`;
    barra.title = `${porcentagem}%`;
    barra.appendChild(preenchimento);
    return barra;
}
