/* =========================================================
   CÓDIGOS CELESTIAIS REVELADOS — comportamentos da página
   ========================================================= */

/* ---------- 1. Menu do celular (abre e fecha) ---------- */

const botaoMenu = document.getElementById("botaoMenu");
const menu = document.getElementById("menu");

botaoMenu.addEventListener("click", () => {
    const aberto = menu.classList.toggle("aberto");
    botaoMenu.classList.toggle("aberto", aberto);
    botaoMenu.setAttribute("aria-expanded", aberto);
});

// ao clicar em um link do menu, fecha o menu
menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        menu.classList.remove("aberto");
        botaoMenu.classList.remove("aberto");
        botaoMenu.setAttribute("aria-expanded", "false");
    });
});

/* ---------- 2. Cabeçalho muda de cor ao rolar ---------- */

const cabecalho = document.querySelector(".cabecalho");
const voltarTopo = document.getElementById("voltarTopo");

function aoRolar() {
    const y = window.scrollY;
    cabecalho.classList.toggle("rolou", y > 40);
    voltarTopo.classList.toggle("visivel", y > 500);
    marcarLinkAtivo();
}

window.addEventListener("scroll", aoRolar);

voltarTopo.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ---------- 3. Destaca no menu a seção que está na tela ---------- */

const secoes = document.querySelectorAll("section[id]");
const linksMenu = menu.querySelectorAll("a");

function marcarLinkAtivo() {
    let atual = "";

    secoes.forEach((secao) => {
        if (window.scrollY >= secao.offsetTop - 140) {
            atual = secao.id;
        }
    });

    linksMenu.forEach((link) => {
        link.classList.toggle("ativo", link.getAttribute("href") === "#" + atual);
    });
}

/* ---------- 4. Ampliar as fotos da galeria ---------- */

const lightbox = document.getElementById("lightbox");
const lightboxImagem = document.getElementById("lightboxImagem");

document.querySelectorAll(".foto").forEach((figura) => {
    figura.addEventListener("click", () => {
        // não abre se a imagem ainda não foi colocada na pasta
        if (figura.classList.contains("sem-imagem")) return;

        const img = figura.querySelector("img");
        lightboxImagem.src = img.src;
        lightboxImagem.alt = img.alt;
        lightbox.classList.add("aberto");
        lightbox.setAttribute("aria-hidden", "false");
    });
});

function fecharLightbox() {
    lightbox.classList.remove("aberto");
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImagem.src = "";
}

document.getElementById("lightboxFechar").addEventListener("click", fecharLightbox);

lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) fecharLightbox();
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fecharLightbox();
});

/* ---------- 5. Vídeos do YouTube (só carregam ao clicar) ----------

   No index.html, o data-video aceita tanto o código do vídeo quanto o
   link inteiro, em qualquer um destes formatos:

       20jwGpTQce4
       https://youtu.be/20jwGpTQce4
       https://www.youtube.com/watch?v=20jwGpTQce4
       https://www.youtube.com/embed/20jwGpTQce4
       https://www.youtube.com/shorts/20jwGpTQce4                        */

function extrairIdDoYoutube(valor) {
    if (!valor) return "";

    valor = valor.trim();

    // já é o código puro: 11 caracteres, sem barra nem ponto
    if (/^[\w-]{11}$/.test(valor)) return valor;

    // senão, procura o código dentro do link
    const achou = valor.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
    return achou ? achou[1] : "";
}

/* Coloca a miniatura do vídeo como fundo da caixa, buscando a imagem
   direto do YouTube. Só a foto é carregada agora — o vídeo em si continua
   entrando apenas no clique, para a página não ficar pesada. */

function mostrarMiniatura(caixa, id) {
    const endereco = (nome) => "https://img.youtube.com/vi/" + id + "/" + nome + ".jpg";

    const capa = document.createElement("img");
    capa.className = "video-capa";
    capa.alt = "";

    const usarPadrao = () => {
        if (capa.dataset.trocou) return false;
        capa.dataset.trocou = "1";
        capa.src = endereco("hqdefault");
        return true;
    };

    capa.addEventListener("load", () => {
        /* Quando o vídeo não tem miniatura em alta, o YouTube não dá erro:
           devolve uma imagem cinza de 120x90 como se estivesse tudo certo.
           Por isso a troca é decidida pelo tamanho, e não pelo erro. */
        if (capa.naturalWidth <= 120) usarPadrao();
    });

    capa.addEventListener("error", () => {
        if (!usarPadrao()) {
            capa.remove();
            caixa.classList.remove("com-capa");
        }
    });

    capa.src = endereco("maxresdefault");

    caixa.classList.add("com-capa");
    caixa.insertBefore(capa, caixa.firstChild);
}

function ligarVideos() {
    document.querySelectorAll(".video").forEach((caixa) => {
    // já ligado antes: não liga duas vezes no mesmo
    if (caixa.dataset.ligado) return;
    caixa.dataset.ligado = "1";

    const idDaCaixa = extrairIdDoYoutube(caixa.dataset.video);
    if (idDaCaixa) mostrarMiniatura(caixa, idDaCaixa);

    caixa.querySelector(".video-play").addEventListener("click", () => {
        const id = extrairIdDoYoutube(caixa.dataset.video);

        if (!id) {
            alert("Este vídeo ainda não foi configurado.\n\nAbra o index.html e coloque no data-video o link do vídeo do YouTube (ou só o código dele).");
            return;
        }

        const iframe = document.createElement("iframe");
        iframe.src = "https://www.youtube.com/embed/" + id + "?autoplay=1";
        iframe.title = caixa.querySelector(".video-titulo").textContent;
        iframe.allow = "accelerometer; autoplay; encrypted-media; picture-in-picture";
        iframe.allowFullscreen = true;

        caixa.innerHTML = "";
        caixa.appendChild(iframe);
    });
    });
}

ligarVideos();

/* ---------- 6. Imagens que ainda não existem na pasta ----------
   Enquanto o arquivo .jpg não for colocado em "imagens/", o site
   mostra um fundo decorativo no lugar, em vez do ícone de erro. */

function tratarImagemQuebrada(img) {
    if (img.closest(".foto")) {
        img.closest(".foto").classList.add("sem-imagem");
    } else if (img.closest(".livro-capa")) {
        img.classList.add("sem-imagem");
    }
}

document.querySelectorAll(".foto img, .livro-capa img").forEach((img) => {
    img.addEventListener("error", () => tratarImagemQuebrada(img));

    // caso o erro tenha acontecido antes deste script rodar
    if (img.complete && img.naturalWidth === 0) {
        tratarImagemQuebrada(img);
    }
});

/* ---------- 7. Elementos aparecem suavemente ao rolar ---------- */

const alvos = document.querySelectorAll(
    ".chamada, .foto, .livro, .contato-item, .capa-colunas p"
);

alvos.forEach((el) => el.classList.add("aparecer"));

const observador = new IntersectionObserver(
    (entradas) => {
        entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add("visivel");
                observador.unobserve(entrada.target);
            }
        });
    },
    { threshold: 0.12 }
);

alvos.forEach((el) => observador.observe(el));

/* Estas duas são preenchidas mais abaixo, quando o leitor de PDF e a
   leitura em voz alta são montados. Ficam aqui em cima para o
   conteudo-remoto.js poder chamá-las depois de refazer os cartões. */
let ligarAbrirPdf = function () {};
let ligarEscutarAudio = function () {};

function ligarBotoesDeLivro() {
    ligarAbrirPdf();
    ligarEscutarAudio();
}

/* ---------- 8. Leitor de PDF dos livros ----------

   Usa o PDF.js (Mozilla) para desenhar cada página num <canvas>.
   Assim a leitura funciona igual em todo navegador, inclusive no
   celular — o visualizador interno do navegador não é usado. */

const leitor = document.getElementById("leitorPdf");

if (leitor && window.pdfjsLib) {

    pdfjsLib.GlobalWorkerOptions.workerSrc = "js/pdfjs/pdf.worker.min.js";

    const palco = document.getElementById("leitorPalco");
    const rotuloPagina = document.getElementById("leitorPagina");
    const botaoAnterior = document.getElementById("leitorAnterior");
    const botaoProxima = document.getElementById("leitorProxima");
    const barraTitulo = leitor.querySelector(".leitor-titulo");
    const linkNovaAba = leitor.querySelector(".leitor-nova-aba");

    let documento = null;
    let folhas = [];            // uma entrada por página do livro
    let paginaAtual = 1;
    let remontando;

    /* Desenha uma página só quando ela chega perto da área visível.
       Sem isto, abrir um livro de 91 páginas travaria o navegador. */
    const vigia = new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
            if (!entrada.isIntersecting) return;
            const folha = folhas[Number(entrada.target.dataset.indice)];
            if (folha) agendarDesenho(folha);
        });
    }, { root: palco, rootMargin: "400px 0px" });

    function limparAviso() {
        const antigo = leitor.querySelector(".leitor-aviso");
        if (antigo) antigo.remove();
    }

    function mostrarAviso(texto) {
        limparAviso();
        const aviso = document.createElement("p");
        aviso.className = "leitor-aviso";
        aviso.textContent = texto;
        palco.appendChild(aviso);
    }

    function esvaziarPalco() {
        folhas.forEach((f) => vigia.unobserve(f.canvas));
        folhas = [];
        palco.innerHTML = "";
    }

    function fecharLeitor() {
        leitor.hidden = true;
        leitor.dataset.aberto = "";
        document.body.classList.remove("leitor-aberto");
        esvaziarPalco();
        if (documento) {
            documento.destroy();
            documento = null;
        }
    }

    /* Desenha uma folha por vez. Sem isto, um livro grande dispararia
       dezenas de desenhos ao mesmo tempo e a página engasgaria. */
    let fila = Promise.resolve();

    function agendarDesenho(folha) {
        if (folha.desenhada || folha.naFila) return;
        folha.naFila = true;
        fila = fila
            .then(() => desenharFolha(folha))
            .then(() => { folha.naFila = false; });
    }

    /* Só vale desenhar o que está perto da área de leitura. A folha que
       não passar aqui continua marcada como pendente e será desenhada
       quando a rolagem chegar nela. */
    function estaPerto(folha) {
        const f = folha.caixa.getBoundingClientRect();
        const p = palco.getBoundingClientRect();
        return f.bottom > p.top - 600 && f.top < p.bottom + 600;
    }

    function desenharVisiveis() {
        folhas.forEach((folha) => {
            if (!folha.desenhada && estaPerto(folha)) agendarDesenho(folha);
        });
    }

    async function desenharFolha(folha) {
        if (folha.desenhada || !estaPerto(folha)) return;
        folha.desenhada = true;   // marca antes, para não desenhar duas vezes

        try {
            // desenha na resolução real da tela, para não sair borrado
            const nitidez = window.devicePixelRatio || 1;
            const vista = folha.pagina.getViewport({ scale: folha.escala * nitidez });

            folha.canvas.width = vista.width;
            folha.canvas.height = vista.height;

            const tarefa = folha.pagina.render({
                canvasContext: folha.canvas.getContext("2d"),
                viewport: vista
            });

            /* Rede de segurança: o PDF.js pausa o desenho quando a aba está
               em segundo plano, então só contamos o tempo com a aba à vista. */
            await Promise.race([
                tarefa.promise,
                new Promise((_, falhar) => {
                    setTimeout(() => {
                        if (!document.hidden) falhar(new Error("demorou demais"));
                    }, 20000);
                })
            ]);
        } catch (e) {
            folha.desenhada = false;
            folha.caixa.classList.add("folha-falhou");
        }
    }

    /* Cria uma folha em branco para cada página, já com o tamanho certo,
       para a barra de rolagem nascer do tamanho do livro inteiro. */
    async function montarFolhas() {
        esvaziarPalco();

        const disponivel = palco.clientWidth - 32;

        for (let numero = 1; numero <= documento.numPages; numero++) {
            const pagina = await documento.getPage(numero);
            const original = pagina.getViewport({ scale: 1 });
            /* o 0.88 deixa a letra um pouquinho menor que a largura
               cheia, para aparecer um pedaço maior do texto */
            const escala = Math.min(disponivel / original.width, 2) * 0.88;
            const vista = pagina.getViewport({ scale: escala });

            const caixa = document.createElement("div");
            caixa.className = "leitor-folha-caixa";

            const canvas = document.createElement("canvas");
            canvas.className = "leitor-folha";
            canvas.dataset.indice = numero - 1;
            canvas.style.width = vista.width + "px";
            canvas.style.height = vista.height + "px";

            caixa.appendChild(canvas);
            palco.appendChild(caixa);

            folhas.push({ pagina, canvas, caixa, escala, desenhada: false });
            vigia.observe(canvas);
        }

        atualizarContador();
        desenharVisiveis();
    }

    /* Descobre qual página está ocupando o topo da área de leitura. */
    function atualizarContador() {
        if (!folhas.length) return;

        const topo = palco.getBoundingClientRect().top;
        let atual = 1;

        for (let i = 0; i < folhas.length; i++) {
            if (folhas[i].caixa.getBoundingClientRect().top - topo <= 80) {
                atual = i + 1;
            }
        }

        paginaAtual = atual;
        rotuloPagina.textContent = atual + " / " + folhas.length;
        botaoAnterior.disabled = atual <= 1;
        botaoProxima.disabled = atual >= folhas.length;
    }

    function irParaPagina(numero) {
        const folha = folhas[numero - 1];
        if (!folha) return;
        palco.scrollTo({ top: folha.caixa.offsetTop - 8, behavior: "smooth" });
    }

    async function abrirLeitor(caminho, titulo) {
        // clicou de novo no mesmo livro: fecha
        if (leitor.dataset.aberto === caminho) {
            fecharLeitor();
            return;
        }

        if (documento) {
            documento.destroy();
            documento = null;
        }

        esvaziarPalco();
        limparAviso();
        barraTitulo.textContent = titulo;
        linkNovaAba.href = caminho;
        rotuloPagina.textContent = "abrindo…";
        botaoAnterior.disabled = true;
        botaoProxima.disabled = true;
        leitor.hidden = false;
        leitor.dataset.aberto = caminho;
        document.body.classList.add("leitor-aberto");

        try {
            documento = await pdfjsLib.getDocument(caminho).promise;
            await montarFolhas();
        } catch (e) {
            documento = null;
            rotuloPagina.textContent = "—";
            mostrarAviso("Não foi possível abrir " + caminho + ". Verifique se o arquivo está na pasta.");
        }
    }

    let esperandoDesenho;
    palco.addEventListener("scroll", () => {
        atualizarContador();
        clearTimeout(esperandoDesenho);
        esperandoDesenho = setTimeout(desenharVisiveis, 120);
    });
    botaoAnterior.addEventListener("click", () => irParaPagina(paginaAtual - 1));
    botaoProxima.addEventListener("click", () => irParaPagina(paginaAtual + 1));
    leitor.querySelector(".leitor-fechar").addEventListener("click", fecharLeitor);

    // setas do teclado pulam de página; Esc fecha o leitor
    document.addEventListener("keydown", (e) => {
        if (leitor.hidden) return;
        if (e.key === "ArrowLeft") irParaPagina(paginaAtual - 1);
        if (e.key === "ArrowRight") irParaPagina(paginaAtual + 1);
        if (e.key === "Escape") fecharLeitor();
    });

    // ao mudar a largura (ex.: girar o celular), remonta na nova escala
    window.addEventListener("resize", () => {
        if (leitor.hidden || !documento) return;
        clearTimeout(remontando);
        remontando = setTimeout(() => {
            const guardada = paginaAtual;
            montarFolhas().then(() => irParaPagina(guardada));
        }, 300);
    });

    ligarAbrirPdf = function () {
        document.querySelectorAll(".abrir-pdf").forEach((botao) => {
            if (botao.dataset.ligado) return;
            botao.dataset.ligado = "1";

            botao.addEventListener("click", () => {
                const dono = botao.closest(".livro, .item");
                const titulo = dono ? dono.querySelector("h3").textContent : "Documento";
                abrirLeitor(botao.dataset.pdf, titulo);
            });
        });
    };

    ligarAbrirPdf();
}

/* ---------- 9. Áudios gravados que ainda não estão na pasta ----------
   Enquanto o arquivo não for enviado para a pasta "audios", o cartão
   avisa em português em vez de mostrar um tocador quebrado. */

document.querySelectorAll(".item-audio .audio-tocador").forEach((tocador) => {
    tocador.addEventListener("error", () => {
        tocador.closest(".item-audio").classList.add("sem-arquivo");
    });
});

/* ---------- 10. "Escutar áudio": leitura automática do livro ----------

   É o segundo tipo de áudio: em vez de um arquivo gravado, o próprio
   navegador lê o livro em voz alta. O texto é retirado do PDF pelo
   PDF.js, uma página por vez, e falado pela voz do aparelho.          */

const barraAudio = document.getElementById("barraAudio");

if (barraAudio && window.speechSynthesis) {

    const barraTituloAudio = document.getElementById("barraAudioTitulo");
    const barraEstado = document.getElementById("barraAudioEstado");
    const botaoPausar = document.getElementById("barraAudioPausar");
    const botaoParar = document.getElementById("barraAudioParar");
    const escolhaVelocidade = document.getElementById("barraAudioVelocidade");
    const campoPagina = document.getElementById("barraAudioPagina");
    const botaoIr = document.getElementById("barraAudioIr");

    const voz = window.speechSynthesis;

    let sessao = 0;          // cresce a cada leitura, para ignorar sobras da anterior
    let docVoz = null;       // PDF aberto para a leitura
    let botaoAtual = null;   // botão "Escutar áudio" que está lendo agora
    let paginaVoz = 0;       // última página cujo texto já foi pego
    let pedacos = [];        // trechos curtos da página atual
    let indice = 0;
    let idioma = "pt-BR";
    let errosSeguidos = 0;   // para não ficar tentando falar sem conseguir
    let velocidade = 1;      // velocidade da voz, escolhida na barra
    let pausadoPeloVisitante = false;
    let travaTela = null;    // pedido para a tela do celular não apagar
    let falaNumero = 0;      // conta as falas, para o vigia saber qual é a atual
    let vigia = null;

    /* ---- Tela acesa ----
       No celular, quando a tela apaga (o que costuma acontecer depois de
       alguns minutos sem tocar nela), o sistema cala a voz do navegador.
       Era isso que fazia a leitura parar no meio. Enquanto o livro está
       sendo lido, pedimos para a tela ficar acesa, como faz um vídeo. */
    async function manterTelaAcesa() {
        if (!("wakeLock" in navigator) || travaTela) return;
        try {
            travaTela = await navigator.wakeLock.request("screen");
            travaTela.addEventListener("release", () => { travaTela = null; });
        } catch (e) {
            /* aparelho sem esse recurso ou com bateria fraca: segue sem */
        }
    }

    function soltarTela() {
        if (travaTela) {
            travaTela.release().catch(() => {});
            travaTela = null;
        }
    }

    /* Recomeça do trecho que estava sendo falado, sem perder o lugar. */
    function retomarDoTrecho() {
        // no meio da troca de página não há o que retomar: ela já vai falar
        if (!docVoz || pausadoPeloVisitante || buscandoPagina) return;
        sessao++;
        const minha = sessao;
        voz.cancel();
        indice = Math.max(0, indice - 1);
        falarProximo(minha);
    }

    /* Se a pessoa saiu do site (trocou de aplicativo, bloqueou a tela)
       e voltou, a voz pode ter sido calada pelo sistema. Ao voltar, a
       tela volta a ficar acesa e a leitura continua de onde parou. */
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState !== "visible" || !docVoz) return;
        manterTelaAcesa();
        if (!pausadoPeloVisitante && !voz.speaking) retomarDoTrecho();
    });

    /* ---- Limpeza do texto do PDF ----
       O texto que sai do PDF vem com palavras cortadas no fim da linha
       ("pala- vra"), números de página soltos e sinais que a voz lê em
       voz alta ("traço", "asterisco"). Aqui isso é arrumado antes. */
    function limparTexto(texto) {
        return texto
            .replace(/([A-Za-zÀ-ÿ])[-‐­]\s+([a-zà-ÿ])/g, "$1$2")   // junta "pala- vra"
            .replace(/[_*#|•·▪■◆►~=<>\[\]{}]+/g, " ")                 // símbolos soltos
            .replace(/[–—]/g, ", ")                                   // travessão vira pausa
            .replace(/(^|\s)-+(?=\s)/g, "$1, ")                      // hífen solto também
            .replace(/(^|\s)-+(?=[A-Za-zÀ-ÿ])/g, "$1")                // travessão de diálogo
            .replace(/\.{3,}|…/g, ". ")                               // reticências e linhas pontilhadas
            .replace(/\s+/g, " ")
            .replace(/^\s*\d{1,4}\s+/, "")                            // número da página no começo
            .replace(/\s+\d{1,4}\s*$/, "")                            // ou no fim
            .trim();
    }

    /* O PDF entrega o texto em pedacinhos, às vezes no meio da palavra
       ("C" + "ódigo"), e os espaços já vêm como pedacinhos próprios.
       Juntar tudo com espaço fazia a voz soletrar ("E i s - me a qui").
       Aqui só entra espaço onde a linha acaba ou onde há um vão de
       verdade entre um pedaço e outro na folha. */
    function textoDaPagina(itens) {
        let texto = "";
        let anterior = null;

        itens.forEach((item) => {
            if (typeof item.str !== "string") return;

            if (anterior && item.transform && anterior.transform) {
                const altura = Math.abs(anterior.transform[3]) || 10;
                const fimAnterior = anterior.transform[4] + (anterior.width || 0);
                const outraLinha = Math.abs(item.transform[5] - anterior.transform[5]) > altura * 0.5;
                const vao = item.transform[4] - fimAnterior > altura * 0.2;
                if ((outraLinha || vao) && !/\s$/.test(texto)) texto += " ";
            }

            texto += item.str;
            if (item.hasEOL) texto += " ";
            anterior = item;
        });

        return texto;
    }

    /* A voz do navegador engasga com textos longos, por isso o texto é
       falado em trechos curtos, cortados no fim das frases. */
    function dividirEmTrechos(texto) {
        const frases = limparTexto(texto).split(/([.!?;:])\s+/);
        const lista = [];
        let atual = "";

        frases.forEach((parte) => {
            if ((atual + " " + parte).trim().length > 220) {
                if (atual.trim()) lista.push(atual.trim());
                atual = parte;
            } else {
                atual += " " + parte;
            }
        });

        if (atual.trim()) lista.push(atual.trim());
        return lista.filter((t) => /[A-Za-zÀ-ÿ0-9]/.test(t));
    }

    /* ---- Escolha da voz ----
       Cada aparelho tem várias vozes, e a primeira da lista costuma ser a
       mais robótica. Aqui damos nota a cada uma e ficamos com a melhor:
       vozes "naturais"/"neurais" (Edge, Windows 11), as do Google (Chrome,
       Android) e as "aprimoradas"/"premium" do iPhone e do Mac soam muito
       mais humanas. Também preferimos o sotaque certo: pt-BR antes de
       pt-PT, e para os livros em espanhol, es-ES antes dos outros. */
    let vozesGuardadas = {};

    function notaDaVoz(v) {
        const nome = (v.name || "").toLowerCase();
        const lang = (v.lang || "").toLowerCase().replace("_", "-");
        let nota = 0;

        if (lang === idioma.toLowerCase()) nota += 50;
        if (/natural|neural|online/.test(nome)) nota += 40;
        if (/premium|enhanced|aprimorad|mejorad/.test(nome)) nota += 35;
        if (/google/.test(nome)) nota += 30;
        if (/luciana|francisca|thalita|antonio|felipe|monica|paulina|elvira|alvaro/.test(nome)) nota += 10;
        if (/compact|espeak|eloquence/.test(nome)) nota -= 30;
        if (v.localService === false) nota += 5;   // vozes da internet costumam ser melhores

        return nota;
    }

    function escolherVoz() {
        if (vozesGuardadas[idioma] !== undefined) return vozesGuardadas[idioma];

        const todas = voz.getVoices() || [];
        if (!todas.length) return null;   // a lista ainda não carregou

        const prefixo = idioma.slice(0, 2).toLowerCase();
        const doIdioma = todas.filter((v) => v.lang && v.lang.toLowerCase().indexOf(prefixo) === 0);

        doIdioma.sort((a, b) => notaDaVoz(b) - notaDaVoz(a));
        vozesGuardadas[idioma] = doIdioma[0] || null;
        return vozesGuardadas[idioma];
    }

    // no Chrome a lista de vozes chega um pouco depois de a página abrir
    if ("onvoiceschanged" in voz) {
        voz.addEventListener("voiceschanged", () => { vozesGuardadas = {}; });
    }

    function mostrarEstado(texto) {
        barraEstado.textContent = texto;
    }

    function pararLeitura() {
        sessao++;
        voz.cancel();
        clearTimeout(vigia);
        soltarTela();
        pausadoPeloVisitante = false;

        if (docVoz) {
            docVoz.destroy();
            docVoz = null;
        }

        if (botaoAtual) {
            botaoAtual.textContent = "Escutar áudio";
            botaoAtual = null;
        }

        pedacos = [];
        indice = 0;
        paginaVoz = 0;
        barraAudio.hidden = true;
        document.body.classList.remove("lendo-em-voz");
        botaoPausar.textContent = "Pausar";
        campoPagina.value = 1;
    }

    /* Pega o texto da próxima página que tenha alguma palavra.
       Devolve false quando o livro acabou. */
    let buscandoPagina = false;

    async function pegarProximaPagina(minha) {
        buscandoPagina = true;
        try {
            return await pegarPagina(minha);
        } finally {
            buscandoPagina = false;
        }
    }

    async function pegarPagina(minha) {
        while (docVoz && paginaVoz < docVoz.numPages) {
            paginaVoz++;
            mostrarEstado("página " + paginaVoz + " de " + docVoz.numPages);
            // mostra na caixinha a página que está sendo lida agora
            campoPagina.value = paginaVoz;

            const pagina = await docVoz.getPage(paginaVoz);
            const conteudo = await pagina.getTextContent();
            if (minha !== sessao) return false;

            const trechos = dividirEmTrechos(textoDaPagina(conteudo.items));

            if (trechos.length) {
                pedacos = trechos;
                indice = 0;
                return true;
            }
        }
        return false;
    }

    async function falarProximo(minha) {
        if (minha !== sessao) return;

        if (indice >= pedacos.length) {
            const tem = await pegarProximaPagina(minha);
            if (minha !== sessao) return;

            if (!tem) {
                mostrarEstado("leitura terminada");
                const guardada = sessao;
                setTimeout(() => { if (guardada === sessao) pararLeitura(); }, 4000);
                return;
            }
        }

        const fala = new SpeechSynthesisUtterance(pedacos[indice++]);
        fala.lang = idioma;
        fala.rate = velocidade;
        const escolhida = escolherVoz();
        if (escolhida) fala.voice = escolhida;

        const estaFala = ++falaNumero;

        fala.onend = () => {
            if (estaFala !== falaNumero) return;
            clearTimeout(vigia);
            errosSeguidos = 0;
            falarProximo(minha);
        };

        /* Um erro aqui costuma ser o "interrupted" de quem apertou Parar —
           e aí a sessão já mudou e nada mais é falado. Se o erro se repetir,
           é o navegador que não está conseguindo falar: melhor parar. */
        fala.onerror = () => {
            if (minha !== sessao || estaFala !== falaNumero) return;
            clearTimeout(vigia);

            /* Tela bloqueada ou outro aplicativo na frente: o sistema
               calou a voz. Insistir agora só gera erro atrás de erro (e
               antes acabava encerrando a leitura). Fica parado aqui, e
               quando a pessoa voltar ao site a leitura continua. */
            if (document.visibilityState !== "visible") return;

            errosSeguidos++;
            if (errosSeguidos > 5) {
                pararLeitura();
                alert("Não foi possível ler este livro em voz alta neste navegador.\n\nVocê ainda pode baixar o PDF ou usar a seção de áudios.");
                return;
            }
            falarProximo(minha);
        };

        voz.speak(fala);
        vigiar(minha, estaFala, fala.text.length);
    }

    /* ---- Vigia ----
       Às vezes a voz do navegador para no meio da leitura sem avisar
       nada (é um defeito conhecido do Chrome, mais comum depois de vários
       minutos falando). Sem aviso, a leitura ficava parada para sempre.
       O vigia dá a cada trecho um tempo bem folgado para terminar; se
       passar disso e a voz estiver calada ou travada, ele recomeça
       daquele trecho. Com a leitura pausada, ele só espera. */
    function vigiar(minha, estaFala, letras) {
        clearTimeout(vigia);
        // ~15 letras por segundo na velocidade normal, com folga de sobra
        const limite = Math.max(20000, (letras / 15) * 1000 * 3 / velocidade);

        vigia = setTimeout(function conferir() {
            if (minha !== sessao || estaFala !== falaNumero) return;
            if (pausadoPeloVisitante || document.visibilityState !== "visible") {
                vigia = setTimeout(conferir, 5000);
                return;
            }
            retomarDoTrecho();
        }, limite);
    }

    async function iniciarLeitura(botao) {
        if (!window.pdfjsLib) {
            alert("A leitura automática precisa do PDF.js, que não carregou.");
            return;
        }

        pararLeitura();

        const minha = sessao;
        const dono = botao.closest(".livro, .item");
        const titulo = dono ? dono.querySelector("h3").textContent : "Livro";

        botaoAtual = botao;
        botao.textContent = "Parar áudio";
        idioma = botao.dataset.idioma || "pt-BR";
        barraTituloAudio.textContent = titulo;
        mostrarEstado("preparando a leitura…");
        barraAudio.hidden = false;
        document.body.classList.add("lendo-em-voz");
        errosSeguidos = 0;
        manterTelaAcesa();

        /* Fala o título agora, ainda dentro do clique. No celular a voz só
           é liberada se a primeira fala sair junto com o toque do visitante;
           esperar o PDF abrir seria tarde demais. */
        const anuncio = new SpeechSynthesisUtterance(titulo);
        anuncio.lang = idioma;
        anuncio.rate = velocidade;
        voz.speak(anuncio);

        let aberto;
        try {
            aberto = await pdfjsLib.getDocument(botao.dataset.pdf).promise;
        } catch (e) {
            pararLeitura();
            alert("Não foi possível abrir " + botao.dataset.pdf + ".\n\nVerifique se o arquivo está na pasta.");
            return;
        }

        // alguém apertou Parar enquanto o livro abria
        if (minha !== sessao) {
            aberto.destroy();
            return;
        }

        docVoz = aberto;
        campoPagina.max = aberto.numPages;
        campoPagina.value = 1;
        paginaVoz = 0;
        pedacos = [];
        indice = 0;
        falarProximo(minha);
    }

    /* Recomeça a leitura na página pedida. O "sessao++" faz as falas
       da leitura anterior serem ignoradas, sem precisar fechar o livro. */
    function pularParaPagina(numero) {
        if (!docVoz) return;

        const pagina = Math.min(Math.max(1, Number(numero) || 1), docVoz.numPages);

        sessao++;
        const minha = sessao;
        voz.cancel();

        paginaVoz = pagina - 1;
        pedacos = [];
        indice = 0;
        botaoPausar.textContent = "Pausar";
        pausadoPeloVisitante = false;

        falarProximo(minha);
    }

    botaoIr.addEventListener("click", () => pularParaPagina(campoPagina.value));

    campoPagina.addEventListener("keydown", (e) => {
        if (e.key === "Enter") pularParaPagina(campoPagina.value);
    });

    /* A velocidade nova vale a partir do próximo trecho falado — poucos
       segundos depois, sem cortar a frase que está no ar. */
    escolhaVelocidade.addEventListener("change", () => {
        velocidade = Number(escolhaVelocidade.value) || 1;
    });

    botaoPausar.addEventListener("click", () => {
        if (pausadoPeloVisitante) {
            pausadoPeloVisitante = false;
            botaoPausar.textContent = "Pausar";
            manterTelaAcesa();
            if (voz.paused) voz.resume();
            // se a voz se perdeu durante a pausa, recomeça do trecho
            if (!voz.speaking) retomarDoTrecho();
        } else {
            pausadoPeloVisitante = true;
            voz.pause();
            botaoPausar.textContent = "Continuar";
            soltarTela();   // pausado, a tela pode apagar normalmente
        }
    });

    botaoParar.addEventListener("click", pararLeitura);

    // sair da página sem deixar a voz falando sozinha
    window.addEventListener("beforeunload", () => voz.cancel());

    ligarEscutarAudio = function () {
        document.querySelectorAll(".escutar-audio").forEach((botao) => {
            if (botao.dataset.ligado) return;
            botao.dataset.ligado = "1";

            botao.addEventListener("click", () => {
                if (botaoAtual === botao) {
                    pararLeitura();
                } else {
                    iniciarLeitura(botao);
                }
            });
        });
    };

    ligarEscutarAudio();

} else {
    // navegador sem leitura em voz alta: o botão avisa em vez de não fazer nada
    document.querySelectorAll(".escutar-audio").forEach((botao) => {
        botao.addEventListener("click", () => {
            alert("Este navegador não sabe ler em voz alta.\n\nVocê ainda pode baixar o PDF ou usar a seção de áudios.");
        });
    });
}

/* roda uma vez ao abrir a página */
aoRolar();
