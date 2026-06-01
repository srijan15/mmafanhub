import { UFCEvent } from '@/types'

export const UFC_EVENTS: UFCEvent[] = [
  {
    id: 'ufc-311',
    name: 'UFC 311: Makhachev vs Tsarukyan 2',
    type: 'ppv',
    date: '2026-01-18T22:00:00-08:00',
    venue: 'Kia Forum',
    location: 'Los Angeles, CA',
    fights: [
      { id: 'ufc311-1', f1: 'Islam Makhachev', f2: 'Arman Tsarukyan', tag: 'Main Event', titleFight: true, weightClass: 'Lightweight' },
      { id: 'ufc311-2', f1: 'Merab Dvalishvili', f2: 'Umar Nurmagomedov', tag: 'Co-Main', titleFight: true, weightClass: 'Bantamweight' },
      { id: 'ufc311-3', f1: 'Renato Moicano', f2: 'Beneil Dariush', tag: 'Main Card', titleFight: false, weightClass: 'Lightweight' },
      { id: 'ufc311-4', f1: 'Jiří Procházka', f2: 'Aleksandar Rakić', tag: 'Main Card', titleFight: false, weightClass: 'Light Heavyweight' },
      { id: 'ufc311-5', f1: 'Raul Rosas Jr', f2: 'Christian Rodriguez', tag: 'Main Card', titleFight: false, weightClass: 'Bantamweight' },
    ]
  },
  {
    id: 'ufc-312',
    name: 'UFC 312: Du Plessis vs Strickland 2',
    type: 'ppv',
    date: '2026-02-08T22:00:00+11:00',
    venue: 'Qudos Bank Arena',
    location: 'Sydney, Australia',
    fights: [
      { id: 'ufc312-1', f1: 'Dricus Du Plessis', f2: 'Sean Strickland', tag: 'Main Event', titleFight: true, weightClass: 'Middleweight' },
      { id: 'ufc312-2', f1: 'Jack Della Maddalena', f2: 'Gilbert Burns', tag: 'Co-Main', titleFight: false, weightClass: 'Welterweight' },
      { id: 'ufc312-3', f1: 'Dan Hooker', f2: 'Carlos Prates', tag: 'Main Card', titleFight: false, weightClass: 'Lightweight' },
      { id: 'ufc312-4', f1: 'Justin Tafa', f2: 'Tallison Teixeira', tag: 'Main Card', titleFight: false, weightClass: 'Heavyweight' },
    ]
  },
  {
    id: 'ufc-fn-vegas-100',
    name: 'UFC Fight Night: Holloway vs Allen',
    type: 'fn',
    date: '2026-02-22T19:00:00-05:00',
    venue: 'UFC Apex',
    location: 'Las Vegas, NV',
    fights: [
      { id: 'fn100-1', f1: 'Max Holloway', f2: 'Arnold Allen', tag: 'Main Event', titleFight: false, weightClass: 'Featherweight' },
      { id: 'fn100-2', f1: 'Viviane Araujo', f2: 'Natalia Silva', tag: 'Co-Main', titleFight: false, weightClass: "Women's Flyweight" },
      { id: 'fn100-3', f1: 'Neil Magny', f2: 'Carlos Prates', tag: 'Main Card', titleFight: false, weightClass: 'Welterweight' },
    ]
  },
  {
    id: 'ufc-313',
    name: 'UFC 313: Pereira vs Ankalaev',
    type: 'ppv',
    date: '2026-03-07T22:00:00-08:00',
    venue: 'T-Mobile Arena',
    location: 'Las Vegas, NV',
    fights: [
      { id: 'ufc313-1', f1: 'Alex Pereira', f2: 'Magomed Ankalaev', tag: 'Main Event', titleFight: true, weightClass: 'Light Heavyweight' },
      { id: 'ufc313-2', f1: 'Renato Moicano', f2: 'Islam Makhachev', tag: 'Co-Main', titleFight: true, weightClass: 'Lightweight' },
      { id: 'ufc313-3', f1: 'Shavkat Rakhmonov', f2: 'Ian Garry', tag: 'Main Card', titleFight: false, weightClass: 'Welterweight' },
    ]
  },
]
