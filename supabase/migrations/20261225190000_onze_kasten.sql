-- De kasten die in de zaal van Del Fuego Pinball staan. Wat er al in staat blijft zoals het is.
insert into public.machines (club_id, name, manufacturer, year, opdb_id)
select public.home_club(), k.name, k.maker, k.year, k.opdb_id
from (values
  ('Mousin'' Around!', 'Bally', 1989, 'G43oq-MJp02'),
  ('Theatre of Magic', 'Bally', 1995, 'G5BLE-MQ75Y'),
  ('Twilight Zone', 'Bally', 1993, 'GrXzD-MjBPX'),
  ('Cactus Canyon', 'Bally', 1998, 'G4835-Mb5eO'),
  ('FunHouse', 'Williams', 1990, 'G5Dz7-Mq139'),
  ('Hook', 'Data East', 1992, 'G42EQ-MJYpj'),
  ('Star Trek', 'Data East', 1991, 'G42qQ-MLn3y'),
  ('Cactus Canyon Continued', 'Eric Priepke', 2012, 'G4835-M2YEn'),
  ('Junk Yard', 'Williams', 1996, 'GRLlj-MQZN8'),
  ('Big Buck Hunter Pro', 'Stern', 2010, 'G4N6n-MLxER'),
  ('NBA', 'Stern', 2009, 'G5K19-MBRlz'),
  ('Gilligan''s Island', 'Bally', 1991, 'GRBxQ-MnKX7'),
  ('Johnny Mnemonic', 'Williams', 1995, 'GR6W8-Mb55B'),
  ('The Machine: Bride of Pin-Bot', 'Williams', 1991, 'GRpee-MePdR'),
  ('WHO dunnit', 'Bally', 1995, 'G50kj-MDqpv'),
  ('The Party Zone', 'Bally', 1991, 'G5oBw-ML3Kw'),
  ('World Cup Soccer', 'Bally', 1994, 'G42E2-MQP9e'),
  ('White Water', 'Williams', 1993, 'GRQKz-MyNXz'),
  ('Jurassic Park', 'Data East', 1993, 'G4ZVB-MJ5lE'),
  ('NBA Fastbreak', 'Bally', 1997, 'GrO0D-MQolo'),
  ('F-14 Tomcat', 'Williams', 1987, 'GRY2O-MLWdy'),
  ('Revenge From Mars', 'Bally', 1999, 'G50Wr-MLeZP'),
  ('The Who''s Tommy Pinball Wizard', 'Data East', 1994, 'GR6do-MLBq4'),
  ('Diner', 'Williams', 1990, 'GRWBd-MLy5p'),
  ('Ripley''s Believe It or Not!', 'Stern', 2004, 'GRWyB-MLz6Z'),
  ('Ghostbusters', 'Stern', 2016, 'GR9Nr-Mz2dY'),
  ('Pirates of the Caribbean', 'Stern', 2006, 'GR7ZX-MQ23b'),
  ('The Addams Family', 'Bally', 1992, 'G4ODR-MDXEy'),
  ('Godzilla', 'Stern', 2021, 'GweeP-MW95j'),
  ('Maverick', 'Data East', 1994, 'GrN9V-ML8nw'),
  ('Last Action Hero', 'Data East', 1993, 'GRwyq-MW9lN'),
  ('Indiana Jones: The Pinball Adventure', 'Williams', 1993, 'G4xZy-MLno6')
) as k (name, maker, year, opdb_id)
where not exists (
  select 1 from public.machines m
  where m.club_id = public.home_club() and split_part(m.opdb_id, '-', 1) || split_part(m.opdb_id, '-', 2) = split_part(k.opdb_id, '-', 1) || split_part(k.opdb_id, '-', 2)
);
