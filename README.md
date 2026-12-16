# Epidius — Food & Dining

Web aplikacion per menune dhe porosite e restorantit Epidius.

## Nisja ne Windows

1. Shpaketo ZIP-in. Hape folderin Epidius (ku ndodhet package.json) ne VS Code.
2. Hap Terminal / PowerShell dhe ekzekuto:

```powershell
npm.cmd install
npm.cmd run dev
```

3. Hape http://localhost:3000.

## Menuja

- 63 karta produktesh dhe 65 zgjedhje te porositshme. Qebapat paraqiten ne nje karte; zgjedh 5, 7 ose 10 cope me 0.60 EUR per cope (3.00, 4.20 ose 6.00 EUR). Extra dhe Macchiato ruajne variantet e tyre.
- 9 kategori, cmimet sipas menuse origjinale, kerkimi, fotografi lokale WebP.
- Shporta ruhet ne telefon ose shfletues (localStorage). Porcionet e qebapave ruhen si zgjedhje te ndara; cmimi kontrollohet edhe ne server.
- Porosi per marrje ne lokal, ne tavoline ose delivery; formulari i delivery mbeshtet lokacionin e pajisjes dhe lidhjen per ta pare ne harte.
- 35 fotografi te derguara nga perdoruesi, te vendosura sipas emrave; 21 fotografi te pijeve nga Pexels. Per ushqimet pa foto te re ruhet fotografia ekzistuese. Fotot jane orientuese, dhe leja e publikimit per fotografite e derguara nuk eshte verifikuar.
- Nuk eshte caktuar ende tarifa e delivery; totalet jane vetem per produktet.
- Opsionet e sakta te extras dhe lidhja e cmimeve 0.50/1.00 me llojin e shteses nuk specifikohen ne menune origjinale. Jane paraqitur si dy zgjedhje me cmim, me shenim per klientin.

## Porosite reale me databaze Neon

Ne PowerShell, ne folderin e projektit:

```powershell
Copy-Item .env.example .env.local
```

- Krijo nje databaze PostgreSQL ne Neon dhe ekzekuto `schema.sql` ne SQL Editor.
- Vendose connection string te `DATABASE_URL` ne .env.local.
- Vendose nje celes te gjate sekret te `ADMIN_KEY` ne .env.local. Mos e ngarko .env.local ne GitHub.
- Rinis serverin. Paneli: http://localhost:3000/admin.
- Ne panel shkruaj celesin ADMIN_KEY per te pare dhe ndryshuar statuset e porosive.
- Pa databaze, menuja, kerkimi dhe shporta punojne, por porosia nuk ruhet. Aplikacioni shfaq mesazhin perkates, jo konfirmim te rreme.
- Pagesa online, tarifa e delivery dhe monitorimi live nga klienti nuk jane implementuar.

## Build

```powershell
npm.cmd run build
```

Fotografite gjenden brenda public/images. Lista e perputhjeve dhe licencave gjendet ne FOTOT.md dhe faqja /burimet-fotove.html. Menuja origjinale gjendet ne public/reference/menu-origjinale.jpg.

Kontrolli i katalogut: `npm.cmd run check:menu`.
