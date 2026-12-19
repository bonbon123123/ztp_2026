---
name: Sklep ZTP
description: Sklep internetowy jako półka z cenówkami; cena jest bohaterem, reszta to drobny druk.
colors:
  tag: "#ffe14d"
  tag-edge: "#cfb82f"
  ink: "#111111"
  ink-hover: "#333333"
  ink-soft: "#4a4a46"
  alert: "#e0312b"
  paper: "#ffffff"
  rail: "#eceae4"
  rail-edge: "#cfccc3"
  rail-dark: "#bbb8ae"
  "off": "#e4e2dc"
  disabled: "#d3d0c8"
  mute: "#8a877c"
  placeholder: "#6b6860"
  line: "#dddddd"
  on-dark-soft: "#cfcfcf"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "66px"
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    letterSpacing: "0.02em"
  title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    letterSpacing: "0.03em"
  action:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    letterSpacing: "0.06em"
  body:
    fontFamily: "Barlow, Helvetica Neue, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "tnum"
  label:
    fontFamily: "Barlow, Helvetica Neue, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.06em"
  fine-print:
    fontFamily: "Barlow, Helvetica Neue, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.25
rounded:
  none: "0px"
  hole: "9999px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "16px"
  lg: "20px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.tag}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
    padding: "12px 20px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.ink-hover}"
    textColor: "{colors.tag}"
  button-primary-disabled:
    backgroundColor: "{colors.disabled}"
    textColor: "{colors.ink-soft}"
  button-tag:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.tag}"
    rounded: "{rounded.none}"
    padding: "0 8px"
    height: "34px"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  button-secondary-hover:
    backgroundColor: "{colors.rail}"
    textColor: "{colors.ink}"
  button-danger:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.alert}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  button-danger-hover:
    backgroundColor: "{colors.alert}"
    textColor: "{colors.paper}"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0 10px"
    height: "40px"
  input-compact:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 8px"
    height: "34px"
  product-tag:
    backgroundColor: "{colors.tag}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "12px 14px 14px"
  product-tag-out:
    backgroundColor: "{colors.off}"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.none}"
    padding: "12px 14px 14px"
  sum-tag:
    backgroundColor: "{colors.tag}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "10px 16px 12px"
  sum-tag-cancelled:
    backgroundColor: "{colors.off}"
    textColor: "{colors.ink-soft}"
  panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    width: "360px"
  status-pending:
    backgroundColor: "{colors.tag}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "3px 8px"
  status-completed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    padding: "3px 8px"
  status-cancelled:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.alert}"
    typography: "{typography.label}"
    padding: "3px 8px"
  nav-bar:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-dark-soft}"
    height: "56px"
    padding: "0 32px"
  nav-link-active:
    backgroundColor: "{colors.tag}"
    textColor: "{colors.ink}"
    padding: "8px 14px"
---

# Design System: Sklep ZTP

## Overview

**Creative North Star: "Cenówka sklepowa"**

Każdy produkt jest żółtą cenówką zawieszoną na szarej szynie półki polskiego sklepu. Cena jest bohaterem: ogromne, wąskie, pogrubione cyfry złotych, podniesione i podkreślone grosze, pod nimi drobne „zł”. Wszystko inne (nazwa, cena za sztukę, kategoria, stan magazynu) to drobny druk, jak na prawdziwej etykiecie. Ta sama cenówka wraca jako suma koszyka i suma zamówienia, więc „ile to kosztuje” zawsze wygląda tak samo.

Świat jest płaski, prostokątny i drukowany: czarny druk na żółtym papierze, białe panele z czarną ramką 1,5px dla koszyka, formularzy i tabel, szara szyna półki jako jedyny element „przestrzenny”. Gęstość jest sklepowa, nie dashboardowa: siatka 4 cenówek w rzędzie, panel 360px po prawej, bez cieni, bez zaokrągleń, bez zdjęć. Czerwień ma jedno znaczenie: błąd, brak, anulowanie.

Interfejs jest tylko desktopowy (oglądany przy ok. 1280 do 1440px) i w całości po polsku.

**Key Characteristics:**
- Żółta cenówka (#ffe14d) jako sygnatura: produkt, suma koszyka, suma zamówienia, licznik „w realizacji”, aktywna zakładka nawigacji.
- Cena w Barlow Condensed 700 z podniesionymi, podkreślonymi groszami.
- Czarny pasek nawigacji 56px, czarne akcje główne z żółtym napisem.
- Prostokąty, ramki 1,5px w kolorze druku, zero cieni.
- Szyna półki pod każdym rzędem cenówek i pod licznikami dashboardu.
- Czerwień wyłącznie semantyczna.

## Colors

Paleta sklepowej półki: żółty papier, czarny druk, szara szyna, jedna czerwień ostrzegawcza.

### Primary
- **Papier cenówki** (tag): tło cenówki produktu, sum (koszyk, zamówienie), aktywnej zakładki nawigacji, nagłówka panelu formularza, statusu „w realizacji”, tekst na czarnych przyciskach, zaznaczenie tekstu. Ma być widoczny i powtarzalny, bo to sygnatura świata.
- **Krawędź cenówki** (tag-edge): dolna linia 1px pod cenówką, obwódka dziurki, ramka licznika „w realizacji”.

### Secondary
- **Czerwień przeceny** (alert): błędy pól (ramka 2px + komunikat), komunikaty `ErrorState`, status „anulowane”, przycisk „Anuluj zamówienie”, hover przycisku „Usuń”. Nigdy dekoracyjnie.

### Neutral
- **Druk** (ink): tekst, ramki paneli/tabel/pól 1,5px, tło nawigacji, tło akcji głównych, status „zrealizowane”, obrys fokusa.
- **Druk wciśnięty** (ink-hover): hover czarnych przycisków.
- **Szary druk** (ink-soft): drobny druk drugorzędny, nagłówki kolumn tabel, etykiety filtrów, opisy pod polami, tekst cenówki „brak”.
- **Biały panel** (paper): tło widoków sklepu, paneli bocznych, tabel, pól, formularzy.
- **Szyna półki** (rail): tło stron logowania/rejestracji, szyna pod cenówkami, pusty stan, hover przycisków drugorzędnych i wierszy tabel (60%).
- **Krawędzie szyny** (rail-edge, rail-dark): górna (2px) i dolna (3px) krawędź szyny; obwódka cenówki „brak”; scrollbar.
- **Wyblakły papier** (off): cenówka produktu bez towaru, suma anulowanego zamówienia.
- **Wyłączone** (disabled): tło każdego trwale nieaktywnego przycisku głównego (brak towaru, pusty koszyk).
- **Wyciszony** (mute) i **podpowiedź** (placeholder): tekst wyłączonych przycisków i placeholdery pól.
- **Linia** (line): 1px separatory wierszy tabel i listy koszyka.
- **Jasny druk na ciemnym** (on-dark-soft): nieaktywne linki i e-mail w nawigacji.

### Named Rules
**The Red Means Loss Rule.** Czerwień (alert) oznacza tylko błąd, brak towaru albo anulowanie. Żadnych czerwonych akcentów, promocji ani dekoracji.

**The Yellow Is Paper Rule.** Żółty jest powierzchnią (papierem cenówki), a nie kolorem tekstu na białym. Jedyny żółty tekst to napis na czarnym przycisku.

## Typography

**Display Font:** Barlow Condensed 600/700 (z Arial Narrow)
**Body Font:** Barlow 400/500/600 (z Helvetica Neue, Arial)

**Character:** Wąski, gruby krój z drukarni cenówek na ceny, nagłówki i akcje, a obok spokojny grotesk z tej samej rodziny na drobny druk. Cyfry zawsze tabelaryczne (`tabular-nums` na całym `.shop`).

### Hierarchy
- **Display** (700, 66px / 52px / 38px, line-height 0.9): tylko cena w komponencie cenówki. 66px na cenówce produktu, 52px w sumie panelu koszyka i zamówienia, 38px w sumie wąskiego podglądu koszyka. Grosze ok. 45% wielkości złotych, podniesione i podkreślone 2px; „zł” ok. 23%, wersaliki. Licznik dashboardu używa tego samego kroju w 44px.
- **Headline** (700, 34px, wersaliki, 0.02em): tytuł widoku (Produkty, Koszyk, Zamówienia, numer zamówienia) i nagłówek panelu formularza.
- **Title** (700, 24px, wersaliki, 0.03em): nagłówek panelu bocznego i sekcji, tytuł pełnego pustego stanu.
- **Action** (700, 18px, wersaliki, 0.06em): napisy akcji głównych; 15px na przycisku „Do koszyka” na cenówce. Logo „Sklep ZTP” 22px, 0.04em.
- **Body** (400, 15px, 1.45): cały tekst interfejsu, wiersze tabel, pozycje koszyka. Wartości i nazwy w wierszach w 600.
- **Label** (600, 12px, wersaliki, 0.06em): nagłówki kolumn tabel, statusy. „Suma” i etykiety liczników w 13px, 0.06 do 0.08em. Etykiety filtrów i pól 12 do 13px 600 bez wersalików.
- **Fine print** (400/600, 12px): drobny druk cenówki (cena za szt., kategoria, stan), stan magazynu w koszyku, komunikaty pod cenówką.

### Named Rules
**The Price Is the Hero Rule.** Największy tekst na ekranie to cena. Żaden nagłówek nie przekracza 34px, a cena na cenówce ma 66px.

**The Split Price Rule.** Cena wyróżniona (cenówka, suma) zawsze jest rozbita na złote, podniesione grosze i „zł”. W tabelach i listach cena jest zwykłym tekstem body w formacie „3,50 zł”.

## Layout

Widok sklepu: czarny pasek 56px, pod nim treść z marginesem 32px po bokach i 24px od góry. Widoki z podsumowaniem (produkty, koszyk, zamówienie, dashboard z ostatnim zamówieniem) to siatka dwóch kolumn: elastyczna treść + panel boczny 360px, odstęp 32px; panel jest przyklejony (`sticky`, 24px od góry). Widoki bez panelu (lista zamówień, dashboard bez zamówień) zajmują pełną szerokość.

Półka: siatka 4 kolumn z odstępem poziomym 20px; każdy rząd stoi na szynie (14px wysokości, wystaje 8px poza siatkę z obu stron, 24px odstępu pod nią). Rząd filtrów nad półką kończy się linią druku 2px.

Formularze logowania i rejestracji: pojedynczy panel max 440px, wyśrodkowany na tle szyny, 9vh od góry.

Rytm odstępów: 6px (szczeliny w kontrolkach), 10px, 16px (wewnętrzny margines paneli i komórek tabel), 20px, 32px (marginesy strony i kolumn). Tabele mają stałe szerokości kolumn i zawsze tę samą kolejność kolumn dla tych samych danych.

## Elevation & Depth

System jest całkowicie płaski: nie ma ani jednego cienia. Głębię daje materiał: żółty papier na białym tle, czarna ramka 1,5px wokół paneli, i szyna półki rysowana dwiema krawędziami (jaśniejsza 2px u góry, ciemniejsza 3px u dołu), która jest jedynym elementem sugerującym przestrzeń.

### Named Rules
**The Printed Not Lifted Rule.** Powierzchnie oddziela kolor i linia, nigdy cień. Stan (hover, aktywność) zmienia kolor tła, nie wysokość.

## Shapes

Wszystko jest prostokątne (promień 0): cenówki, przyciski, pola, panele, statusy, tabele. Linie strukturalne mają 1,5px w kolorze druku (ramki paneli, tabel, pól, przycisków drugorzędnych), separatory wierszy 1px w kolorze linii, błąd pola 2px czerwienią. Jedynym kołem jest dziurka cenówki do zawieszenia na haczyku (10px, biała, obwódka w krawędzi cenówki) w prawym górnym rogu. Naklejka „BRAK” na cenówce bez towaru jest obrócona o -6°, czarna z białym napisem. Ikony to jedna kreska 2,25px z kwadratowymi zakończeniami (minus, plus, usuń).

## Components

### Buttons
- **Shape:** prostokąt bez zaokrągleń (0px).
- **Primary:** czarne tło, żółty napis w kroju action, wersaliki. Pełna szerokość w panelu (Złóż zamówienie, Zakończ zamówienie, 12px w pionie) i w formularzu (48px wysokości). Na cenówce kompaktowy wariant 34px, napis 15px.
- **Hover / Focus:** tło ink-hover; fokus to obrys 2px w kolorze druku z odsunięciem 2px (na ciemnym pasku obrys żółty).
- **Disabled / Busy:** prawdziwe `disabled` dla stanów trwałych (brak towaru, pusty koszyk): tło disabled, tekst ink-soft, kursor not-allowed. Trwająca operacja to `busy`: `aria-disabled`, krycie 60%, kursor oczekiwania, bez efektu hover; fokus zostaje na przycisku. Tak samo we wszystkich wariantach.
- **Secondary:** białe tło, ramka 1,5px druku, tekst body 600, hover tło szyny (Edytuj koszyk, Wróć do produktów, Szczegóły zamówienia).
- **Danger:** białe tło, ramka i tekst czerwone, hover pełna czerwień z białym napisem (Anuluj zamówienie).
- **Text link:** podkreślenie z odsunięciem 3px, hover zdejmuje podkreślenie (Wyczyść filtry, Spróbuj ponownie, numer zamówienia).

### Wspólne komponenty (kod)
Wygląd żyje w jednym miejscu, widoki tylko je składają. Efekty specyficzne dla miejsca dokłada się przez `className` (marginesy, szerokość) albo propsy.
- `components/Button.tsx`: `Button` (akcja) i `ButtonLink` (nawigacja) z propsami `variant` (`primary`, `secondary`, `danger`, `plain`, `stepper`), `size` (`sm` 34px na cenówce, `md`, `lg`, `none`), `block` (pełna szerokość), `busy` (tylko `Button`) i `className`. `SubmitButton` w `FormBits.tsx` to `Button` 48px.
- `components/Panel.tsx`: `PageTitle` (tytuł widoku 34px), `SidePanel` (panel 360px z paskiem tytułu), `PanelFacts` (Pozycje / Liczba sztuk), `SumTag` (suma jako cenówka, `struck` dla anulowanych), `ShelfRail` (listwa półki).
- `components/DataTable.tsx`: `DataTable` (ramka, stałe szerokości kolumn, nagłówek drobnym drukiem), `Tr`, `Td`.
- `components/OrdersTable.tsx`: lista zamówień, ta sama na /orders i na dashboardzie.
- Dalej: `PriceTag`, `ProductTag`, `StatusBadge`, `CartAside`, `CheckoutButton`, `Navbar`, `Field`/`FormPanel`, `LoadingState`/`ErrorState`/`EmptyState`.

### Chips (statusy)
- **Style:** prostokątna naklejka, ramka 1,5px, label 12px wersaliki.
- **State:** w realizacji: żółte tło, czarny druk; zrealizowane: czarne tło, biały druk; anulowane: białe tło, czerwona ramka i tekst.

### Cards / Containers
- **Corner Style:** 0px.
- **Background:** panele boczne i tabele białe z ramką 1,5px druku; nagłówek panelu oddzielony linią 1,5px.
- **Shadow Strategy:** brak (patrz Elevation & Depth).
- **Internal Padding:** 16px; panel formularza 24px.

### Inputs / Fields
- **Style:** białe tło, ramka 1,5px druku, 0px, 40px wysokości w formularzach i 34px w filtrach, na cenówce i w krokowcu ilości. Pola liczbowe bez natywnych strzałek; checkbox i select natywne, checkbox w kolorze druku.
- **Focus:** globalny obrys 2px druku.
- **Error:** ramka 2px czerwieni + komunikat 13px 600 czerwony pod polem (na cenówce: biały tekst na czerwonym pasku); podpowiedź znika, gdy jest błąd.

### Navigation
- **Style:** czarny pasek 56px, logo „Sklep ZTP” w kroju display 22px wersaliki, linki body 15px w on-dark-soft z odstępem 14px.
- **States:** hover białe tło 10% i biały tekst; aktywna zakładka to żółta cenówka (tło tag, druk ink, 600). Koszyk pokazuje liczbę sztuk w nawiasie. Po prawej e-mail i podkreślone „Wyloguj”.

### Cenówka produktu (signature)
Żółty prostokąt z dolną krawędzią tag-edge i dziurką w rogu: nazwa 15px 600, cena display 66px, linia drobnego druku (cena za szt. · kategoria | stan, przy ≤3 szt. „ostatnie N szt.”), opcjonalnie „W koszyku: N szt.”, na dole pole ilości 56px + przycisk „Do koszyka”. Bez towaru cenówka blednie do off, cena jest przekreślona 3px, pojawia się naklejka „BRAK”, a pole ilości znika.

### Suma jako cenówka (signature)
Żółty blok wewnątrz białego panelu: po lewej „SUMA” (13px, 600, wersaliki, 0.08em), po prawej cena display 52px (38px w podglądzie koszyka). Dla anulowanego zamówienia blok blednie do off, a cena jest przekreślona.

### Szyna półki i stany
Szyna (rail z krawędziami rail-edge/rail-dark) stoi pod każdym rzędem cenówek i pod rzędem liczników dashboardu (liczniki: liczba 44px display nad etykietą, kolory jak statusy). Pełny pusty stan to pusta półka: blok szyny z tytułem w kroju title. Ładowanie to mały żółty kwadrat z czarnym obrysem pulsujący obok tekstu; błąd to biały blok z ramką 2px czerwieni, „Błąd:” na czerwono i link „Spróbuj ponownie”.

## Do's and Don'ts

### Do:
- **Do** pokazywać każdą wyróżnioną kwotę przez komponent cenówki (złote, podniesione podkreślone grosze, „zł”), a w tabelach jako „3,50 zł” w body.
- **Do** stawiać rzędy cenówek i liczników na szynie półki.
- **Do** używać ramek 1,5px w kolorze druku dla paneli, tabel, pól i przycisków drugorzędnych.
- **Do** zostawiać akcję główną widoku jako jedyny czarny blok z żółtym napisem w panelu bocznym.
- **Do** blaknąć do off (i przekreślać cenę) dla rzeczy niedostępnych lub anulowanych, zamiast je ukrywać.
- **Do** obsługiwać stany ładowania, błędu i braku danych tylko przez wspólne LoadingState, ErrorState i EmptyState.

### Don't:
- **Don't** dodawać cieni ani zaokrągleń; jedynym kołem jest dziurka cenówki.
- **Don't** używać czerwieni do czegokolwiek poza błędem, brakiem towaru i anulowaniem.
- **Don't** budować widoków z siatki białych kart z cieniem i niebieskim przyciskiem.
- **Don't** wymyślać zdjęć produktów, promocji ani logo; dane to tylko to, co zwraca API. Przekreślenie ceny oznacza wyłącznie brak towaru lub anulowanie, nigdy „starą cenę”.
- **Don't** robić nagłówków większych niż cena (34px to sufit dla tytułów).
