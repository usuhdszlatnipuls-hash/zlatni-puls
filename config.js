/* Zlatni puls (SF.3.4.08.06.0086) – konfiguracija mjesečnog kalendara aktivnosti */
'use strict';
const ZZ = {
  VERZIJA: '2026-12-02',
  PROJEKT: {
    naziv: 'Zlatni puls',
    kod: 'SF.3.4.08.06.0086',
    prijavitelj: 'Udruga sindikata umirovljenika Hrvatske Dugo Selo',
    trajanjeMj: 36
  },
  BOJA_GL: '#0f2f6b',

  BOJE: [
    { k: 'plava',     bg: '#D6E6F8', rub: '#7FA7D6' },
    { k: 'zelena',    bg: '#D9F0DC', rub: '#7DBE88' },
    { k: 'breskva',   bg: '#FCE5CC', rub: '#E3A869' },
    { k: 'roza',      bg: '#F8DAE4', rub: '#D78AA5' },
    { k: 'lavanda',   bg: '#E7DEF6', rub: '#A48FD1' },
    { k: 'žuta',      bg: '#FFF4BF', rub: '#DCC254' },
    { k: 'tirkiz',    bg: '#D5F1EE', rub: '#6CC2B8' },
    { k: 'koralj',    bg: '#F9DCD3', rub: '#E08E78' },
    { k: 'pistacija', bg: '#E2EFCB', rub: '#9DBE63' },
    { k: 'bež',       bg: '#F2E6D8', rub: '#C8A882' },
    { k: 'perivinkl', bg: '#DCE3FB', rub: '#8A9BE0' },
    { k: 'siva',      bg: '#E9E9EC', rub: '#A3A3AD' },
    { k: 'ljubičasta', bg: '#E8DCF7', rub: '#7B4BC4' },
    { k: 'crvena',    bg: '#F9D6D6', rub: '#D9534F' }
  ],

  /* Mjesta održavanja; lok = lokacija u listu Termini (Dugo Selo / Brckovljani / Rugvica / Online) */
  LOKACIJE: [
    { k: 'SUH',  lok: 'Dugo Selo',   naziv: 'Prostor Udruge SUH Dugo Selo' },
    { k: 'GUU',  lok: 'Dugo Selo',   naziv: 'Gradska udruga umirovljenika' },
    { k: 'CM',   lok: 'Dugo Selo',   naziv: 'Dom hrvatskih branitelja' },
    { k: 'GDCK', lok: 'Dugo Selo',   naziv: 'GDCK Dugo Selo' },
    { k: 'SP',   lok: 'Dugo Selo',   naziv: 'Sportska soba, Kažotića 2' },
    { k: 'STAK', lok: 'Brckovljani', naziv: 'Društveni dom Štakorovec' },
    { k: 'UUB',  lok: 'Brckovljani', naziv: 'Udruga umirovljenika Brckovljani' },
    { k: 'RUG',  lok: 'Rugvica',     naziv: 'Društveni dom Rugvica' },
    { k: 'CRN',  lok: 'Rugvica',     naziv: 'Društveni dom Črnec' },
    { k: 'ON',   lok: 'Online',      naziv: 'Online, platforma Zoom' }
  ],
  OPCINE: ['Dugo Selo', 'Brckovljani', 'Rugvica'],

  /* Aktivnosti (šifre kao u listu Termini / Provedba_mape) */
  AKTIVNOSTI: [
    { s: 'A1.1', naziv: 'Edukacija OCD - Osnove gerontologije', kratko: 'Edukacija – gerontologija', boja: 'lavanda', grupa: 'A1', redaka: 15 },
    { s: 'A1.2', naziv: 'Edukacija OCD - Metodičko-andragoška', kratko: 'Edukacija – andragogija', boja: 'lavanda', grupa: 'A1', redaka: 15 },
    { s: 'A1.3', naziv: 'Edukacija OCD - Pristupačnost OSI', kratko: 'Edukacija – pristupačnost', boja: 'lavanda', grupa: 'A1', redaka: 15 },
    { s: 'A1.4', naziv: 'Edukacija OCD - Tehnologija za zdrav život', kratko: 'Edukacija – tehnologija', boja: 'lavanda', grupa: 'A1', redaka: 15 },
    { s: 'A1.5', naziv: 'Edukacija OCD - Digitalna fotografija i fotoknjige', kratko: 'Edukacija – digitalna fotografija', boja: 'lavanda', grupa: 'A1', redaka: 15 },
    { s: 'A1.6', naziv: 'Edukacija OCD - Recikliranje kao kreativni izraz', kratko: 'Edukacija – recikliranje', boja: 'lavanda', grupa: 'A1', redaka: 15 },
    { s: 'A1.7', naziv: 'Edukacija OCD - Horizontalna načela', kratko: 'Edukacija – horizontalna načela', boja: 'lavanda', grupa: 'A1', redaka: 15 },
    { s: 'A2.1.1', naziv: 'Medijska pismenost i zaštita od financijskih prijevara', kratko: 'Med. pismenost', boja: 'perivinkl', grupa: 'EDU', redaka: 15, lok: 'SUH' },
    { s: 'A2.1.2', naziv: 'Radionice početne informatičke pismenosti', kratko: 'Informatika', boja: 'plava', grupa: 'EDU', redaka: 15, lok: 'CM', voditelj: 'Damir Mesić' },
    { s: 'A2.2.1', naziv: 'Kognitivne radionice', kratko: 'Kognitivna', boja: 'žuta', grupa: 'FPS', redaka: 15 },
    { s: 'A2.2.2', naziv: 'Sportsko-rekreativne radionice', kratko: 'Sport', boja: 'zelena', grupa: 'FPS', redaka: 15 },
    { s: 'A2.2.3', naziv: 'Izlet', kratko: 'Izlet', boja: 'koralj', grupa: 'FPS', redaka: 50 },
    { s: 'A2.2.4', naziv: "Kreativne 'uradi sam' radionice", kratko: 'Kreativna', boja: 'breskva', grupa: 'FPS', redaka: 15, lok: 'SUH' },
    { s: 'A2.2.5', naziv: 'Radionice izrade rukotvorina', kratko: 'Rukotvorine', boja: 'roza', grupa: 'FPS', redaka: 15, lok: 'RUG' },
    { s: 'A2.2.6', naziv: 'Društveno-korisne, volonterske i radionice ljepote', kratko: 'Društveno korisne', boja: 'tirkiz', grupa: 'FPS', redaka: 15 },
    { s: 'A2.2.7', naziv: 'Radionice zdravog kuhanja', kratko: 'Zdravo kuhanje', boja: 'pistacija', grupa: 'FPS', redaka: 15 },
    { s: 'A2.2.8', naziv: 'Javne sportsko-zdravstvene manifestacije', kratko: 'Manifestacija', boja: 'koralj', grupa: 'FPS', redaka: 30 },
    { s: 'A2.2.9', naziv: 'Vježbe u vodi', kratko: 'Vodovježbe', boja: 'tirkiz', grupa: 'FPS', redaka: 15 },
    { s: 'A3.1', naziv: 'Pravno savjetovanje', kratko: 'Pravno', boja: 'bež', grupa: 'A3', redaka: 10 },
    { s: 'A3.2', naziv: 'Psihološko savjetovanje', kratko: 'Psihološko', boja: 'bež', grupa: 'A3', redaka: 10 },
    { s: 'A3.3', naziv: 'Nutricionističko savjetovanje', kratko: 'Nutricionističko', boja: 'bež', grupa: 'A3', redaka: 10 },
    { s: 'A3', naziv: 'Zdravstveno savjetovanje – nutricionističko, zdravstveno, preventivno', kratko: 'Zdravstveno savjetovanje', boja: 'bež', grupa: 'A3', redaka: 10 },
    { s: 'A4.1.1', naziv: 'Info kutak - Gradska udruga umirovljenika', kratko: 'Info GUU', boja: 'siva', grupa: 'A4', redaka: 10, voditelj: 'Kristina Kordina' },
    { s: 'A4.1.2', naziv: 'Info kutak - Crne mambe', kratko: 'Info CM', boja: 'siva', grupa: 'A4', redaka: 10, lok: 'CM', voditelj: 'Kristina Kordina' },
    { s: 'A4.1.3', naziv: 'Info kutak - GDCK Dugo Selo', kratko: 'Info GDCK', boja: 'siva', grupa: 'A4', redaka: 10, voditelj: 'Kristina Kordina' },
    { s: 'MDSO', naziv: 'Manifestacija povodom Međunarodnog dana starijih osoba', kratko: 'Dan starijih osoba', boja: 'koralj', grupa: 'FPS', redaka: 30 },
    { s: 'OST', naziv: 'Ostalo', kratko: 'Ostalo', boja: 'plava', grupa: 'OST', redaka: 15 }
  ],

  MJESECI: ['siječanj', 'veljača', 'ožujak', 'travanj', 'svibanj', 'lipanj', 'srpanj', 'kolovoz', 'rujan', 'listopad', 'studeni', 'prosinac'],
  MJESECI_G: ['siječnja', 'veljače', 'ožujka', 'travnja', 'svibnja', 'lipnja', 'srpnja', 'kolovoza', 'rujna', 'listopada', 'studenoga', 'prosinca'],
  DANI: ['Ponedjeljak', 'Utorak', 'Srijeda', 'Četvrtak', 'Petak', 'Subota', 'Nedjelja'],
  DANI_K: ['Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub', 'Ned'],

  DISCLAIMER: 'Projekt sufinancira Europska unija iz Europskog socijalnog fonda plus. Izneseni stavovi i mišljenja samo su autorova i ne odražavaju nužno službena stajališta Europske unije ili Europske komisije. Ni Europska unija niti Europska komisija ne mogu se smatrati odgovornima za njih.'
};

ZZ.akt = function (s) { return ZZ.AKTIVNOSTI.find(a => a.s === s) || ZZ.AKTIVNOSTI[ZZ.AKTIVNOSTI.length - 1]; };
ZZ.boja = function (k) { return ZZ.BOJE.find(b => b.k === k) || ZZ.BOJE[0]; };
ZZ.lok = function (k) { return ZZ.LOKACIJE.find(l => l.k === k); };
/* općina (Dugo Selo / Brckovljani / Rugvica / Online) za mjesto održavanja; '' = odredi API */
ZZ.lokZa = function (mjesto) {
  const n = String(mjesto || '').toLowerCase();
  const l = ZZ.LOKACIJE.find(x => x.naziv.toLowerCase() === n);
  if (l) return l.lok;
  if (/štakorovec|brckovljan|božjakovin/.test(n)) return 'Brckovljani';
  if (/rugvic|črnec/.test(n)) return 'Rugvica';
  if (/online|zoom/.test(n)) return 'Online';
  return '';
};
