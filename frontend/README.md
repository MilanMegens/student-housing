# Student Housing BV

Website voor de medewerkers van Student Housing BV, gemaakt voor de challenge Student Housing (HBO-ICT, Fontys Hogeschool, semester 1).

Met de website kunnen medewerkers:

- evenementen aanmaken, aanpassen en verwijderen
- het energie- en gasverbruik bekijken, in totaal en per huis
- de reviews van de bewoners per huis bekijken
- bewoners per mail vragen om een review te schrijven

Bewoners krijgen een mail met vijf sterren. Via de link in die mail plaatsen ze hun review, zonder dat ze hoeven in te loggen.

## Inhoud

- [Stack](#stack)
- [Wat heb je nodig](#wat-heb-je-nodig)
- [Installeren](#installeren)
- [Starten](#starten)
- [Mappenstructuur](#mappenstructuur)
- [Pagina's en API](#paginas-en-api)
- [Samenwerken met Git](#samenwerken-met-git)
- [Veelvoorkomende problemen](#veelvoorkomende-problemen)
- [Use cases](#use-cases)

## Stack

| Onderdeel | Keuze |
|---|---|
| Front-end | React 19 met TypeScript, gebouwd met Vite |
| Styling | Tailwind CSS v4, fonts DM Sans en Manrope |
| Routing | TanStack Router (routes op basis van bestanden) |
| Grafieken | Chart.js met react-chartjs-2 |
| Iconen | SVG's als component via vite-plugin-svgr |
| Back-end | Node.js met Express |
| Database | MySQL (lokaal via XAMPP) met mysql2 |
| Mail | Nodemailer via de SMTP-server van Brevo |

De browser praat nooit rechtstreeks met de database. De front-end vraagt alles op bij de back-end via `/api/...`, en de back-end haalt het uit MySQL. Zo staan de inloggegevens van de database nooit in de browser.

```
Browser (React, poort 5173)  →  /api/...  →  Express (poort 3000)  →  MySQL
                                                     ↓
                                              Brevo (mails)
```

## Wat heb je nodig

- [Node.js](https://nodejs.org) (LTS-versie)
- [Git](https://git-scm.com)
- [XAMPP](https://www.apachefriends.org) voor MySQL en phpMyAdmin
- Voor mails: een gratis account bij [Brevo](https://www.brevo.com) met een SMTP-sleutel

## Installeren

### 1. Project ophalen

```bash
git clone https://github.com/MilanMegens/student-housing.git
cd student-housing
```

### 2. Pakketten installeren

De front-end en de back-end hebben elk hun eigen pakketten. Installeer ze in de juiste map, niet in de hoofdmap.

```bash
cd frontend
npm install
cd ../backend
npm install
```

### 3. Database opzetten

1. Start **MySQL** in het XAMPP Control Panel.
2. Ga naar http://localhost/phpmyadmin en open het tabblad **Importeren**.
3. Kies het bestand `backend/database.sql` en klik op **Importeren**.

Het bestand maakt zelf de database `database_studenthousing` aan, met alle tabellen en testdata:

| Tabel | Inhoud |
|---|---|
| `huis`, `kamer` | 20 huizen in Amsterdam, Rotterdam en Groningen, met hun kamers |
| `student`, `huurperiode` | Testbewoners en in welk huis en welke kamer ze wonen |
| `energiekosten` | Gas en elektriciteit per huis per maand, van 2020 tot en met oktober 2026 |
| `review` | 63 reviews van testbewoners |
| `review_verzoek` | De links uit de reviewmails (leeg) |
| `medewerker`, `evenement`, `aanmelding` | Medewerkers en evenementen met aanmeldingen |
| `meting` | Voor de metingen van de sensoren (leeg) |

Heb je de database al? Importeer het bestand dan gewoon opnieuw. De tabellen worden eerst verwijderd en daarna opnieuw gemaakt, dus alles wat je zelf hebt toegevoegd, zoals reviews en evenementen, ben je dan kwijt.

De testdata bevat alleen verzonnen namen en adressen. Zet nooit echte persoonsgegevens in deze repository, want hij is openbaar. Maak je een nieuwe export van de database, controleer dan of er geen echte e-mailadressen in `review_verzoek` staan.

### 4. Omgevingsvariabelen

Kopieer `backend/.env.example` naar een nieuw bestand `backend/.env` en vul de waarden in.

```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=database_studenthousing

# Mail via Brevo (Settings > SMTP & API)
MAIL_HOST=smtp-relay.brevo.com
MAIL_PORT=587
MAIL_USER=jouw-login@smtp-brevo.com
MAIL_PASS=jouw-smtp-sleutel
MAIL_FROM=een-geverifieerd-adres@voorbeeld.nl

# Tijdens het testen gaan alle mails naar dit adres
MAIL_TEST_ONTVANGER=jouw-eigen-adres@voorbeeld.nl

# Adres van de website, voor de links in de mails
SITE_URL=http://localhost:5173
```

Let op:

- Zet `.env` **nooit** in Git. Daarin staan wachtwoorden en sleutels. Het bestand staat al in `.gitignore`.
- `MAIL_FROM` moet een afzender zijn die je in Brevo hebt geverifieerd. Een schooladres zoals `@student.fontys.nl` wordt geweigerd.
- Laat `MAIL_TEST_ONTVANGER` ingevuld zolang je test. Dan gaan alle mails naar dat adres, en in het onderwerp staat voor wie de mail eigenlijk bedoeld was.

## Starten

Je hebt **twee terminals** nodig: één voor de back-end en één voor de front-end. Zorg ook dat MySQL in XAMPP draait.

**Terminal 1: back-end**

```bash
cd backend
npm run dev
```

De API draait op http://localhost:3000. Test het met http://localhost:3000/api/test.

**Terminal 2: front-end**

```bash
cd frontend
npm run dev
```

Open de website op http://localhost:5173. Vite ververst de pagina vanzelf als je een bestand opslaat.

Alle verzoeken naar `/api` stuurt Vite door naar de back-end op poort 3000. Dat staat in `vite.config.ts`. Daardoor hoef je in de front-end nergens `localhost:3000` te typen.

### Alle commando's

| Map | Commando | Wat het doet |
|---|---|---|
| `frontend` | `npm run dev` | Start de website met live herladen |
| `frontend` | `npm run build` | Controleert de TypeScript en maakt een versie voor productie in `dist/` |
| `frontend` | `npm run preview` | Bekijkt de productieversie lokaal |
| `frontend` | `npm run lint` | Controleert de code op fouten |
| `backend` | `npm run dev` | Start de API en herstart vanzelf bij wijzigingen |
| `backend` | `npm start` | Start de API zonder automatisch herstarten |

## Mappenstructuur

```
student-housing/
├── backend/                     Express-server en API
│   ├── index.js                 Start de server en bevat de routes voor energie, huizen en reviews
│   ├── db.js                    Verbinding met MySQL (pool)
│   ├── mailer.js                Verstuurt mails via Brevo, met de testomleiding
│   ├── reviewVerzoek.js         Routes om reviewmails te versturen (UCU01)
│   ├── reviewPlaatsen.js        Routes waarmee bewoners een review plaatsen (UC06)
│   ├── mail/
│   │   ├── reviewVerzoek.js     HTML- en tekstversie van de reviewmail
│   │   └── logo.png             Logo dat in de mail wordt meegestuurd
│   ├── database.sql             Alle tabellen en testdata in één bestand
│   ├── .env.example             Voorbeeld van de instellingen
│   └── package.json
│
├── frontend/                    React-app
│   ├── public/                  Bestanden die letterlijk worden meegegeven, zoals de favicon
│   ├── src/
│   │   ├── routes/              Eén bestand per pagina (zie hieronder)
│   │   ├── components/          Onderdelen die je op meerdere plekken gebruikt
│   │   ├── assets/              Logo en iconen
│   │   ├── types.ts             TypeScript-types voor de data uit de API
│   │   ├── kleuren.ts           Kleuren voor de lijnen in de grafieken
│   │   ├── index.css            Tailwind, fonts en de kleuren van de huisstijl
│   │   ├── main.tsx             Startpunt van de app
│   │   └── routeTree.gen.ts     Wordt automatisch gemaakt, niet zelf aanpassen
│   ├── vite.config.ts           Plugins en de doorverwijzing van /api
│   └── package.json
│
└── README.md
```

### Routes

TanStack Router maakt van elk bestand in `src/routes/` een pagina. De bestandsnaam bepaalt het adres.

| Bestand | Adres | Pagina |
|---|---|---|
| `__root.tsx` | | Vaste layout met de sidebar. Op `/review/...` wordt de sidebar weggelaten |
| `index.tsx` | `/` | Dashboard |
| `evenementen.tsx` | `/evenementen` | Evenementen |
| `energie.tsx` | `/energie` | Energiedashboard met de tabbladen Totaal en Per huis |
| `reviews.index.tsx` | `/reviews` | Overzicht van alle huizen met hun gemiddelde score |
| `reviews.$huisId.tsx` | `/reviews/3` | Alle reviews van één huis |
| `review.$token.tsx` | `/review/<code>` | Pagina voor bewoners om een review te plaatsen |

Een `$` in de naam betekent dat dat deel van het adres een variabele is. Een punt in de naam wordt een `/` in het adres.

### Componenten

| Component | Gebruikt voor |
|---|---|
| `Sidebar` | Het menu links, met het actieve item gemarkeerd |
| `Knop` | De filterknoppen, zoals Maand en Jaar |
| `EnergieOverzicht`, `EnergieGrafiek` | Het totale verbruik van stroom en gas |
| `EnergiePerHuis`, `HuizenGrafiek`, `HuisKiezer` | Het verbruik per huis vergelijken, met maximaal 6 huizen |
| `chartSetup` | Registreert de onderdelen van Chart.js en stelt Nederlandse getallen in |
| `Sterren` | Laat een score zien, ook met gedeeltelijk gevulde sterren |
| `SterrenKiezer` | Klikbare sterren op de reviewpagina |
| `score` | Zet een score om naar Nederlandse notatie, zoals 3,75 |
| `ReviewItem` | Eén review die je kunt uitklappen |
| `ReviewVerzoekModal` | Het venster om reviewmails te versturen |

## Pagina's en API

| Methode | Route | Wat het doet |
|---|---|---|
| GET | `/api/test` | Controleert of de server en de database werken |
| GET | `/api/energie` | Totaal verbruik per jaar en maand |
| GET | `/api/energie/per-huis` | Verbruik per huis per maand |
| GET | `/api/huizen` | Alle huizen met stad en adres |
| GET | `/api/reviews/locaties` | Alle huizen met hun gemiddelde score |
| GET | `/api/reviews/:huisId` | Eén huis met al zijn reviews |
| GET | `/api/review-verzoek/ontvangers` | Bewoners per huis, om reviewmails naar te sturen |
| POST | `/api/review-verzoek` | Verstuurt reviewmails |
| GET | `/api/review/:token` | Gegevens voor de reviewpagina van een bewoner |
| POST | `/api/review/:token` | Slaat een review op. Elke link werkt maar één keer |

### Hoe de reviewmail werkt

1. Een medewerker klikt op **Review vragen** en kiest huizen, bewoners of losse e-mailadressen.
2. De back-end maakt per ontvanger een willekeurige code van 64 tekens en slaat die op in `review_verzoek`.
3. De bewoner krijgt een mail. Elke ster linkt naar `/review/<code>?sterren=<aantal>`.
4. Op die pagina staat het gekozen aantal sterren al goed. De bewoner vult in wat positief is en wat beter kan.
5. De review wordt opgeslagen en de link wordt als gebruikt gemarkeerd. Dat gebeurt samen in één transactie.

## Samenwerken met Git

- In `main` staat alleen code die werkt en die een teamgenoot heeft gecontroleerd. Direct pushen naar `main` is geblokkeerd met een ruleset.
- Maak voor elke use case een eigen branch vanaf `main`, bijvoorbeeld `feature/uc04-energieverbruik-bekijken`. Voor onderdelen zonder use case gebruik je een beschrijvende naam, zoals `feature/layout-sidebar`.
- Is je onderdeel af, push dan je branch en open een pull request. Een teamgenoot moet de pull request goedkeuren voordat hij in `main` kan.
- Verwijder de branch na het mergen.

```bash
# Nieuwe branch beginnen
git switch main
git pull
git switch -c feature/uc01-evenement-aanmaken

# Werk opslaan en online zetten
git add .
git commit -m "UC01: formulier met validatie"
git push -u origin feature/uc01-evenement-aanmaken

# Na het mergen
git switch main
git pull
git branch -d feature/uc01-evenement-aanmaken
```

Begin een commitbericht met de code van de use case, gevolgd door een korte beschrijving, bijvoorbeeld `UC04: lijndiagram met filters`.

## Veelvoorkomende problemen

**`routeTree.gen.ts` blokkeert `git switch` of `git pull`.**
Vite maakt dit bestand opnieuw aan terwijl hij draait. Stop Vite eerst met Ctrl + C. Zet het bestand daarna terug:

```bash
git restore frontend/src/routeTree.gen.ts
```

**De website laadt, maar er komt geen data.**
Controleer of de back-end draait (`npm run dev` in `backend`) en of MySQL in XAMPP aan staat. Kijk ook in de terminal van de back-end of daar een foutmelding staat.

**`Cannot find module` of `Failed to resolve import`.**
Je hebt waarschijnlijk `npm install` in de verkeerde map gedaan. Voer het opnieuw uit in `frontend` of `backend`.

**Rode lijnen in VS Code terwijl alles werkt.**
Druk op Ctrl + Shift + P en kies **TypeScript: Restart TS Server**.

**De mail is verstuurd maar komt niet aan.**
Kijk in Brevo bij Transactional > Logs. Bij "Access denied" of een soft bounce ligt het meestal aan de afzender. Gebruik dan een adres dat je in Brevo hebt geverifieerd.

## Use cases

| Code | Use case | Status |
|---|---|---|
| UC01 | Evenement aanmaken | |
| UC02 | Evenement bewerken | |
| UC03 | Evenement verwijderen | |
| UC04 | Energieverbruik bekijken | Klaar |
| UC05 | Reviews bekijken | Klaar |
| UC06 | Review plaatsen | Klaar |
| UCU01 | E-mail versturen | Klaar |
| UCU02 | Verbruik per huis vergelijken | Klaar |