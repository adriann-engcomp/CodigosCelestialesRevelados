-- =========================================================
-- Livros em espanhol: liga os PDFs trazidos do site antigo
-- (codigoscelestialesrevelados.com) e acrescenta o Armagedom.
--
-- Rodar UMA vez no Supabase: SQL Editor > New query > colar > Run.
--
-- Só preenche quem ainda está sem PDF (midia vazia): se alguém já
-- tiver posto outro arquivo pelo painel, ele não é trocado.
-- Os arquivos ficam na pasta livros/ do próprio site.
-- =========================================================

update public.conteudos as c
set midia = v.pdf
from (values
    ( 6, 'livros/codigo-tantrico-divino-dios-uno-absoluto.pdf'),
    ( 7, 'livros/el-codigo-tupa-cielo-y-tierra.pdf'),
    (11, 'livros/codigo-tantrico-la-flor-del-corazon.pdf'),
    (12, 'livros/codigo-tantrico-el-arbol-de-la-vida.pdf'),
    (13, 'livros/divino-codigo-de-los-reinos-superiores.pdf'),
    (14, 'livros/codigo-tantrico-la-joya-del-corazon-1.pdf'),
    (15, 'livros/codigo-tantrico-la-joya-del-corazon-2.pdf'),
    (16, 'livros/codigo-tantrico-la-joya-del-corazon-3.pdf'),
    (17, 'livros/codigo-tantrico-la-joya-del-corazon-4.pdf'),
    (18, 'livros/ekadanta-bhakti-siddhanta.pdf')
) as v(posicao, pdf)
where c.tipo = 'livro-es'
  and c.posicao = v.posicao
  and coalesce(c.midia, '') = '';

insert into public.conteudos (tipo, posicao, titulo, resumo, midia, imagem) values
    ('livro-es', 19, 'Código Celestial do Armagedom', '',
     'livros/codigo-tantrico-del-armagedon.pdf',
     'livros/ImagensDosLivros/codigo-tantrico-del-armagedon.jpeg')
on conflict (tipo, posicao) do nothing;


-- CONFERÊNCIA: deve listar 19 livros; só Tao Galáctico (5),
-- Universal (8) e Andino (9) continuam sem PDF.
select posicao, titulo, midia
from public.conteudos
where tipo = 'livro-es'
order by posicao;
