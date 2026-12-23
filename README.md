# FireUp

FireUp je appka na denné úlohy, disciplínu a XP (pôvodný názov „Ohnisko“). Hráč si plánuje úlohy, plní ich, zbiera XP, levely, coiny a skiny a súťaží s kamošmi v rebríčku. Autor: Dominik Petraško (Olmo4522).

## Kde appka beží

| Verzia | Kde | Poznámka |
|---|---|---|
| Web / iPhone | `docs/` → GitHub Pages: https://olmo4522.github.io/FRIEUP/ | iPhone používa web (pridať na plochu) |
| Android | `FireUp-projekt/` (WebView appka, balík `sk.fireup.app`) | HTML/JS je v `FireUp-projekt/app/src/main/assets/www/` |

**Obe verzie musia mať rovnaký kód.** Každá zmena sa robí v `docs/index.html` aj v `FireUp-projekt/app/src/main/assets/www/index.html` (a rovnako `secret.js`, `extra.js`, assety).

## Release

- Push do `main` → GitHub Actions `.github/workflows/build.yml` zostaví APK (Gradle 8.7, Java 17, Android 34) a vydá GitHub release `v1.0.<run_number>` so súborom `FireUp.apk`.
- Android appka si sama kontroluje nové releasy a ponúkne update (`extra.js`, `FireUpNative.update(url)`).
- GitHub Pages sa nasadí automaticky z `docs/` (web sa aktualizuje sám).
- `versionCode` = číslo behu workflow (`VERSION_CODE`).
- Assety pre vianočný event generuje workflow `xv-assets.yml` + `tools/xv_assets.py` + `tools/xv-src.txt` (druhy bg / fl / badge / vid / vidfl).

## Štruktúra súborov

- `docs/index.html` – celá appka v jednom súbore (CSS + JS). Hlavný skript končí riadkom `window.SFX=SFX;window.closeLayer=closeLayer;S=lsGet()||seed();` – nové bloky kódu sa vkladajú tesne **pred** neho, nové CSS pred komentár `/* GTA 6 update banner */`.
- `docs/extra.js` – prístupová brána (registrácia e-mail + PIN, povolené účty), cloud save, kontrola aktualizácií.
- `docs/secret.js` – canvas efekty pre Secret skiny (`window.SecretFX`: `flame`, `bg`, `box`, `hatch`, `flameStep`, `bgStep`, `boxStep`).
- `docs/xv/` – obrázky a videá vianočného eventu (webp, mp4).
- `docs/sw.js` – service worker, `manifest.webmanifest`, ikony.
- `FireUp-projekt/app/src/main/java/sk/fireup/app/MainActivity.java` – WebView, natívne notifikácie (`setReminders`, `askNotif`), update APK.

### Ako sa rozširuje kód
Funkcie appky sú bežné deklarácie (`function renderShop(){…}`), takže nové funkcie ich **obaľujú**: `const _old=renderShop;renderShop=function(){const h=_old();return h.replace(…)}`. Takto sú napojené `renderShop`, `renderToday`, `renderLB`, `header`, `flameSVG`, `skinPreview`, `applySkin`, `showNews`, `remPlan`, `setLog`, `totalXP`, `rawXP`, `fdCard`, `xvSection`, `xvAdvState`, `xvAdvGrid`, `xvAdvOpen`, `showBan`…

Kontrola syntaxe pred pushom: vytiahnuť všetky `<script>` bloky do jedného súboru a spustiť `node -e "new Function(…)"`.

## Dáta hráča

- Stav je v `localStorage` pod kľúčom `ohnisko` (objekt `S`), uložený cez `save()`.
- Dôležité polia: `name`, `tasks` (úlohy: `id`, `name`, `icon`, `type` single/count/list, `goal`, `days`, `from`, `time`, `week`), `log` (`log[deň][idÚlohy]`), `ts` (čas splnenia), `quests`, `owned` (skiny), `eq` (nasadené skiny: `bg`, `flame`, `accent`, `icons`), `lv`, `ban`, `seenNews`.
- Vianočný event: `xvAdv` (otvorené okienka), `xvBonus`, `xvSpent`, `xvPity`, `xvAuto`, `xeBoxAt`, `xeC`/`xeX` (Secret bonusy), `seenXe`.
- Tímy a darčeky: `team` (`elf`/`sob`), `gGot`, `gBox`, `tmRew`, `tmChests`, `tbanAt`.
- Cloud save podľa e-mailu (kolekcia `saves`), `fbId()` = `"u"+e-mail[0..24]` pre registrovaných, inak náhodné `"d…"`.

## Herné systémy

- **XP:** úloha = 50 XP (`XP_TASK`). Level: prvý level 300 XP, každý ďalší o 100 viac (`levelOf`).
- **Tiery ohňa:** Iskra (LVL 1), Plamienok (2), Plameň (4), Vatra (6), Požiar (10), Legenda (15).
- **Denné questy** (Questy) – bonus XP za splnenie podmienok dňa.
- **Úlohy sa dajú plniť len dnes a včera** (od 24. 12. 2026 15:00). Staršie aj budúce dni sú uzamknuté.
- **Týždne:** šípky ‹ › nad dňami prepínajú týždne (plánovanie dopredu), tlačidlo „Dnes“ vracia späť.
- **Obchod:** coiny, skiny v kategóriách Pozadie / Oheň / Farba / Ikony, boxy s raritami.
- **Rarity:** Bežný, Vzácny, Epický, Legendárny, Mýtický a **Secret** (nad mýtickou, dúhová).
- **Rebríček:** Firestore kolekcia `lb` (týždenný a celkový), pódium top 3. Skrytí hráči: `LB_HIDE`.
- **Anti-cheat:** 10 úloh za 5 minút → **ban na 48 h** (`BAN_N`, `BAN_WIN`, `BAN_LEN`), odklikané úlohy sa vrátia a XP sa zarazia. Odban v kóde: `codeUnban()` (podľa `fbId`) alebo `nameUnban()` (podľa mena). Server odban: kolekcia `unban`.
- **Notifikácie:** `remPlan()` vracia plán pripomienok; Android natívne (`FireUpNative.setReminders`), web cez Notification API.
- **Fotky k úlohám:** vypnuté (pridávanie aj feed sú skryté), dáta ostali v kolekcii `feed`.

## Eventy

### GTA 6 event (november 2026)
Ružovo-fialový štýl, odznak #1 GTA 6 pre Adama, GTA úlohy.

### Vianočný event (6. 12. 2026 19:20 – 31. 12. 2026 23:59)
- Konštanty: `XV_START`, `XV_END`, `XV_FROM`, `XV_TO`, `XV_ADV_TO` (24. 12.).
- Vianočné coiny (`xvCoins()` = zarobené − minuté): úloha +500, perfektný deň +1000, quest 15 za 1 XP, darček 1000. **Po skončení eventu prepadnú.**
- Boxy `XVBOXES`: Perníkový (200), Ľadový (450), Hviezdny (700). Pity: po 30 boxoch istá legenda. Duplikát vráti 25 %. Auto-otváranie.
- 19 vianočných skinov (Higgsfield), 6 farieb s odznakom, padajúci sneh, zimná ikona appky.
- Adventný kalendár 7. – 24. 12.: okienko sa otvorí po 1 splnenej úlohe v ten deň.

### Štedrovečerný update (24. 12. 2026 15:00, `XE_AT`)
- **Okienko 24:** od 15:00 po **10 splnených úlohách** v ten deň → **100 000 coinov**, mýtický oheň Betlehemská hviezda a odomknutie boxu.
- **Štedrovečerný box:** 500 coinov, dostupný 24 h od otvorenia okienka (`XE_LIFE`). Tabuľka `XE_TAB`:
  - Secret: Srdce Vianoc 0,05 %, Zlatá polnoc 0,05 %
  - Mythic 2 % (Horská chata, Štedrý večer, Snehová búrka, Polárny plameň)
  - Legendary 9 % (10 000 coinov 1 %, Polárna žiara, Vianočné svetlá, Zlatý sob, Fialové sane)
  - Epic 34 % (1 000 coinov 10 %, Vianočné svetielka, Mrazivé okno, Cukrová palička, Ihličie, Zelený stromček, Perníková chalúpka)
  - Rare 54,9 % (500 coinov 22 %, 200 coinov 32,9 %)
- **Secret skiny** (kreslené v `secret.js`, živé canvasy):
  - **Srdce Vianoc** (`xe-fl-secret`) – oheň, **+10 % XP** za úlohu.
  - **Zlatá polnoc** (`xe-bg-secret`) – pozadie (3D otáčajúci sa stromček, hrad, jazero, ohňostroje, sane…), **+20 % vianočných coinov** za úlohu.
  - Bonusy sa pripisujú pri splnení úlohy so skinom nasadeným a pri odškrtnutí sa vrátia.
- **Secret animácia otvorenia** (inšpirovaná „gargantuan hatch“ z Pet Simulator 99): vesmír → guľa sa zmrští → výbuch s bleskami → biely záblesk → fialová obloha → item priletí → SECRET! a konfety.
- **Elfovia vs. Sobi:** hráč sa po 15:00 pridá do menšieho tímu (kolekcia `team`, tím sa nedá zmeniť). Každá splnená úloha do 31. 12. = 1 bod. Karta so skóre v Rebríčku a na Dnes.
  - Od 1. 1. 0:00 si víťazi (pri remíze obaja) vyberú: **10 exkluzívnych truhlíc** (`S.tmChests`, otvoria sa v novoročnom evente) alebo **24 h ban pre hráča z druhého tímu** (kolekcia `tban`, zabanovaný neprichádza o XP). Výber do 7. 1.
- **Darček kamošovi:** v Rebríčku poslať 100 – 5 000 vianočných coinov alebo zaplatený box (kolekcia `gift`). Príjemca ho rozbalí pri ďalšom otvorení appky.
- **Odpočet do Nového roka** (karta na Dnes a v Obchode) a ohňostroj o polnoci.

### Novoročný event (od 1. 1. 2027 0:00)
Zatiaľ len odpočet. Obsah (coiny, truhlice, skiny) sa ešte navrhne; exkluzívne truhlice pre víťazov Elfovia vs. Sobi sa otvoria tu.

## Firebase (Firestore)

Projekt `fireup-46409`, REST API (`FDROOT()`), pravidlá sa menia vo Firebase konzole (Firestore → Rules). Kolekcie:

| Kolekcia | Na čo | Pravidlá (zjednodušene) |
|---|---|---|
| `lb` | rebríček | čítanie všetci; zápis len polia `nick, xp, wxp, wk, lv, streak, flame, at` |
| `unban` | odban zo servera | len čítanie |
| `feed` | fotky (vypnuté) | čítanie, mazanie; vytváranie zakázané |
| `react` | reakcie na fotky | oheň / neverím |
| `team` | Elfovia vs. Sobi | `t` elf/sob (nedá sa zmeniť), `p` 0–4999, `n` meno |
| `gift` | darčeky | `to, from, fn, c (0–5000) alebo b (id boxu), at`; mazanie po vyzdvihnutí |
| `tban` | 24 h ban od víťaza | `by, bn, at, until` |
| `saves` | cloud save | podľa e-mailového kľúča |

## Testovanie a ukážky

- Lokálne: Playwright s Chrome (`--no-sandbox`) a statický server nad `docs/`.
- Ukážka s posunutým dátumom: skript podvrhne `Date` (napr. 24. 12. 15:32), naplní `localStorage` testovacím profilom a nahradí Firestore falošnou pamäťovou databázou, aby nič nešlo do skutočného rebríčka.

## História zmien (výber)

- GTA 6 event, odznak Adam, odban Matúš.
- Vianočný event, adventný kalendár, boxy, auto-open, notifikácie, cloud save, zimné ikony.
- Odstránený Oliver z appky aj rebríčka.
- Fix zatvárania „Čo je nové“ na iPhone.
- Odpočet na Štedrovečerný update a rada šetriť coiny.
- Vypnuté pridávanie fotiek a skrytý feed fotiek (21. 12.).
- Štedrovečerný update, úlohy len dnes a včera, prepínanie týždňov (23. 12.).
- Odban Dano, ban 48 h namiesto permabanu (23. 12.).
- Elfovia vs. Sobi, Darček kamošovi, koniec eventu 31. 12., odpočet do Nového roka, odmeny pre víťazov (23. 12.).
