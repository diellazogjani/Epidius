# Epidius — Food & Dining

Aplikacion mobil web (PWA) per menune dhe porosite e nje restoranti. Klienti mund te porosite per marrje ne lokal ose delivery; administratori menaxhon produktet, porosite dhe raportet.

## Ekzekutimi lokal

Kerkohet Node.js 22 dhe nje databaze Neon PostgreSQL. Instalo varesite me `npm ci`. Krijo `.env.local` me variablat `DATABASE_URL`, `ADMIN_KEY`, `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `APP_URL` (lokalisht `http://localhost:3000`). Mos publiko vlerat sekrete. Per databaze te re, apliko `schema.sql` dhe migrimet sipas rendit numerik, perfshire `sql/07-rejection-reason.sql`. Per databaze ekzistuese kontrollo migrimet e aplikuara.

```sh
npm test
npm run build
npm run dev
```

Hap http://localhost:3000. Paneli i administratorit: `/admin`. Per testimin PWA perdor `npm run build` dhe `npm start`.

## Publikimi

Importo projektin ne Vercel, konfiguro variablat e mjedisit dhe vendos `APP_URL` ne adresen HTTPS publike. GitHub Actions ekzekuton testet dhe build-in.

## Kufizimet

Menuja mund te ruhet offline; porosite kerkojne internet. Njoftimet brenda aplikacionit perditesohen periodikisht. Gmail ka limite dergimi. Raportet aktuale bazohen ne deri 100 porosite e fundit. Nuk ofrohen rezervime ose pagesa online.
