-- Online scores per speelkast.
alter table public.game_sessions add column kast text not null default 'blus' check (kast ~ '^[a-z0-9-]{2,24}$');
alter table public.game_scores add column kast text not null default 'blus' check (kast ~ '^[a-z0-9-]{2,24}$');
drop index public.game_scores_score_idx;
create index game_scores_kast_idx on public.game_scores (kast, score desc);
