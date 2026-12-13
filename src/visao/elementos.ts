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

export function criarLupa(): SVGSVGElement {
    const espaco = "http://www.w3.org/2000/svg";
    const lupa = document.createElementNS(espaco, "svg");
    lupa.setAttribute("viewBox", "0 0 24 24");
    lupa.setAttribute("aria-hidden", "true");

    const desenho = document.createElementNS(espaco, "path");
    desenho.setAttribute("d", "M10.5 3a7.5 7.5 0 1 0 0 15a7.5 7.5 0 1 0 0-15zM16 16l5 5");
    desenho.setAttribute("fill", "none");
    desenho.setAttribute("stroke", "currentColor");
    desenho.setAttribute("stroke-width", "2.2");
    desenho.setAttribute("stroke-linecap", "round");
    lupa.appendChild(desenho);

    return lupa;
}
