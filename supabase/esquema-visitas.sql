-- =====================================================================
-- CÓDIGOS CELESTIAIS REVELADOS — contador de visitas do site
--
-- Rode este arquivo UMA VEZ no SQL Editor do Supabase, DEPOIS do
-- esquema.sql. Ele cria a lista de visitas que aparece na aba
-- "Visitas" do painel.
--
-- Pode rodar de novo sem medo: nada é apagado nem duplicado.
--
-- NÃO guarda IP e NÃO guarda nada que identifique a pessoa. O que
-- entra aqui é só o que o próprio navegador conta de graça:
--
--   pagina        qual endereço do site foi aberto
--   origem        a marca do link (?origem=whatsapp), quando tem
--   veio_de       o site de onde a pessoa clicou, quando ele informa
--   dispositivo   celular ou computador
--   primeira_vez  se é a primeira vez daquele navegador
--   entrou_em     dia e hora
--
-- Por que isso importa: sem IP e sem nome, nenhuma linha daqui aponta
-- para uma pessoa — é contagem, não ficha. Um número de visitas não
-- pede política de privacidade; uma lista de IPs, sim.
-- =====================================================================


create table if not exists public.visitas (
    id           bigserial   primary key,
    pagina       text        not null default '' check (length(pagina)  <= 120),
    origem       text        not null default '' check (length(origem)  <= 40),
    veio_de      text        not null default '' check (length(veio_de) <= 120),
    dispositivo  text        not null default '' check (dispositivo in ('celular', 'computador', '')),
    primeira_vez boolean     not null default true,
    entrou_em    timestamptz not null default now()
);

-- a consulta do painel é sempre "as últimas primeiro"
create index if not exists visitas_por_data on public.visitas (entrou_em desc);

alter table public.visitas enable row level security;


-- QUEM ESCREVE: o visitante, sem precisar entrar.
--
-- Tem de ser assim: a visita é anônima, então é o próprio navegador
-- de quem entrou no site que grava a linha. O limite de tamanho de
-- cada coluna, lá em cima, é o que impede alguém de usar esta porta
-- para despejar texto no banco.
drop policy if exists "visitante registra a visita" on public.visitas;
create policy "visitante registra a visita"
    on public.visitas for insert
    to anon, authenticated
    with check (true);


-- QUEM LÊ: só administrador. O visitante grava e não vê nada — nem a
-- própria linha, nem a de ninguém.
drop policy if exists "admin le as visitas" on public.visitas;
create policy "admin le as visitas"
    on public.visitas for select
    to authenticated
    using (public.e_admin());


-- REPARE que não existe regra de UPDATE nem de DELETE. Pelo site,
-- ninguém altera nem apaga visita. Para limpar as antigas (um dia a
-- tabela cresce), use o SQL Editor, que passa por cima das regras:
--
--     delete from public.visitas where entrou_em < now() - interval '1 year';


-- ---------------------------------------------------------------------
-- COMO SABER DE ONDE A PESSOA VEIO
--
-- O navegador só informa o site de origem (o "veio_de") quando a pessoa
-- clica num link numa PÁGINA da internet. WhatsApp e Instagram abrem o
-- link dentro do aplicativo e não informam nada; quem digita o endereço
-- ou usa os favoritos também não. O Google informa apenas "google.com",
-- sem o que foi pesquisado.
--
-- Então, para ter certeza da origem, marque o link ao divulgar:
--
--     .../CodigosCelestialesRevelados/?origem=whatsapp
--     .../CodigosCelestialesRevelados/?origem=instagram
--     .../CodigosCelestialesRevelados/?origem=bio
--
-- O site lê essa marca e grava na coluna "origem". A marca também pode
-- vir como ?utm_source=..., que é o nome que o Google e as ferramentas
-- de anúncio usam. Quem entrar sem marca nenhuma aparece como "direto".
-- ---------------------------------------------------------------------


-- ---------------------------------------------------------------------
-- CONFERÊNCIA
-- ---------------------------------------------------------------------

select count(*) as visitas_registradas from public.visitas;
