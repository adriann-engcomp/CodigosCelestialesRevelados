/* =========================================================
   CÓDIGOS CELESTIAIS REVELADOS — contador de visitas

   Grava UMA linha na tabela visitas quando alguém abre o site,
   e essa linha aparece na aba "Visitas" do painel.

   O que vai para o banco está escrito, campo por campo, no
   arquivo supabase/esquema-visitas.sql. Em resumo: página,
   origem do link, site de onde veio o clique, celular ou
   computador, primeira vez ou não, dia e hora.

   O que NÃO vai: IP, nome, e-mail, nada que aponte para uma
   pessoa. É contagem, não ficha — e é de propósito.

   Nada aqui dentro é capaz de derrubar a página: se o Supabase
   estiver fora do ar, se o projeto tiver sido pausado ou se a
   pessoa estiver sem internet, a visita simplesmente não é
   contada e o site segue igual.
   ========================================================= */

/* Conta uma vez por sessão do navegador, e não a cada F5 ou a cada
   volta para a página: senão um visitante que abre o site três vezes
   de manhã viraria três visitas, e o número deixaria de significar
   "quanta gente entrou". Fechar o navegador encerra a sessão. */
const VISITA_MARCA = "visita-registrada";

/* Esta outra marca não vence com a sessão: é o que diz se o navegador
   já tinha estado aqui antes, para separar visitante novo de quem
   voltou. */
const VISITA_JA_ESTEVE = "visita-ja-esteve";

/* A origem só pode ser uma palavra curta e simples: letras, números,
   hífen e sublinhado. Qualquer coisa fora disso vira nada. Isto é para
   o painel não acabar mostrando texto estranho que alguém tenha posto
   no endereço de propósito. */
function limparOrigem(valor) {
    if (!valor) return "";

    const limpo = String(valor)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "");

    return limpo.slice(0, 40);
}

/* A marca do link: ?origem=whatsapp (o nome que usamos aqui) ou
   ?utm_source=whatsapp (o nome que o Google e as ferramentas de
   anúncio usam). Sem marca nenhuma, fica "direto".

   Guarda na sessão porque a marca só vem no primeiro endereço: se a
   pessoa navegar pelo site e a visita for gravada depois, a origem
   continua sabida. */
function descobrirOrigem() {
    let marca = "";

    try {
        const endereco = new URLSearchParams(window.location.search);
        marca = limparOrigem(endereco.get("origem") || endereco.get("utm_source"));
    } catch (e) {
        /* navegador antigo sem URLSearchParams: fica sem marca */
    }

    if (marca) {
        try {
            sessionStorage.setItem("visita-origem", marca);
        } catch (e) {
            /* paciência */
        }
        return marca;
    }

    try {
        return sessionStorage.getItem("visita-origem") || "direto";
    } catch (e) {
        return "direto";
    }
}

/* De qual site veio o clique. Só o endereço do site, nunca o caminho
   inteiro — "google.com", não a página exata.

   Volta vazio quando o navegador não informa (WhatsApp, Instagram,
   endereço digitado, favoritos) e quando o clique foi dentro do
   próprio site, que não é vinda de fora. */
function descobrirVeioDe() {
    const vindo = document.referrer;
    if (!vindo) return "";

    try {
        const onde = new URL(vindo).hostname.replace(/^www\./, "");
        if (!onde || onde === window.location.hostname) return "";
        return onde.slice(0, 120);
    } catch (e) {
        return "";
    }
}

/* Celular ou computador. A largura da tela erra menos que tentar
   adivinhar pelo nome do navegador, e é o que interessa saber: se o
   conteúdo está sendo lido na mão ou na mesa. */
function descobrirDispositivo() {
    const largura = window.innerWidth || document.documentElement.clientWidth || 0;
    return largura > 0 && largura <= 820 ? "celular" : "computador";
}

/* Primeira vez deste navegador? Depois da primeira visita a marca fica
   guardada e as próximas contam como quem voltou. Navegador que não
   deixa guardar nada (aba privada, por exemplo) conta sempre como
   primeira vez — e está bem: é o melhor que se sabe sem identificar
   ninguém. */
function ehPrimeiraVez() {
    try {
        if (localStorage.getItem(VISITA_JA_ESTEVE)) return false;
        localStorage.setItem(VISITA_JA_ESTEVE, "1");
        return true;
    } catch (e) {
        return true;
    }
}

async function registrarVisita() {
    // painel ainda não ligado: não há banco para contar nada
    if (typeof supabaseConfigurado !== "function" || !supabaseConfigurado()) return;

    try {
        if (sessionStorage.getItem(VISITA_MARCA)) return;
    } catch (e) {
        /* navegador sem sessionStorage: conta e segue */
    }

    const visita = {
        pagina: (window.location.pathname || "/").slice(0, 120),
        origem: descobrirOrigem(),
        veio_de: descobrirVeioDe(),
        dispositivo: descobrirDispositivo(),
        primeira_vez: ehPrimeiraVez()
    };

    /* Marca ANTES de mandar, não depois: se a gravação demorar e a
       pessoa der F5 no meio, não entram duas linhas da mesma visita. */
    try {
        sessionStorage.setItem(VISITA_MARCA, "1");
    } catch (e) {
        /* paciência */
    }

    const endereco = SUPABASE.ENDERECO.replace(/\/+$/, "") + "/rest/v1/visitas";

    try {
        await fetch(endereco, {
            method: "POST",
            headers: {
                /* Só o apikey, igual à leitura do conteúdo (conteudo-remoto.js),
                   que já funciona. A chave nova "sb_publishable_" não é um
                   token de login, e mandada também como "Bearer" o Supabase
                   pode recusar a gravação. */
                apikey: SUPABASE.CHAVE,
                "Content-Type": "application/json",
                Prefer: "return=minimal"
            },
            body: JSON.stringify(visita)
        });
    } catch (e) {
        /* sem internet, projeto pausado, tabela ainda não criada,
           bloqueador de rastreamento: nada disso é problema da página */
    }
}

registrarVisita();
