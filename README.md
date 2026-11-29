# AgroGain

Run your agribusiness from your pocket. A React Native (Expo) app for Nigerian farmers and agro-traders. It handles stock, sales and revenue for several businesses, staff access control, a crop disease doctor, daily farm tasks, and planting roadmaps for every state.

## Features

- **Multi-business**: run several farms, shops or processing units from one account and switch between them.
- **Products and inventory**: price, cost, unit, opening stock and reorder level for each product. Restock, remove stock, and see a full movement history.
- **Sales**: a fast checkout with quantity steppers. Stock goes down automatically, and the app refuses to sell more than you have.
- **Revenue and analytics**: revenue, profit, sales count and margin for today, 7 days, 30 days or all time, with change against the previous period. Also a 7-day chart, top products, stock value and low-stock alerts.
- **Staff and permissions**: add workers with roles (Manager, Sales attendant, Storekeeper, Farm hand) and turn each permission on or off. Hand the phone to a staff member and the app shows only what they're allowed to see. Their sales are recorded under their name.
- **Crop doctor**: snap or upload a photo, tick the symptoms, and get a diagnosis from a library of 16 common diseases and pests of cassava, maize, tomato, yam, rice, cocoa and plantain. Each one comes with treatment, prevention and a day-by-day treatment plan.
- **Daily farm tasks**: turn a treatment plan or planting roadmap into scheduled tasks in one tap. Tasks are grouped by overdue, today and coming up, and each plan shows its progress.
- **Smart crop advisory**: covers all 36 states and the FCT, mapped to their agro-ecological zone. For each zone it shows the rainy season and typical rainfall, the planting window for 8 crops, and a dated roadmap from land preparation to harvest.

Everything is stored on the phone and works offline.

## Photo AI

The crop doctor matches the symptoms the farmer ticks. To add photo-based AI, set `EXPO_PUBLIC_DETECT_URL` to your own HTTPS endpoint, as described in `lib/detector.ts`. It receives the crop, the symptoms and the image, and returns a disease id. Keep model API keys on that server, never in the app.

## Run it

```bash
npm install
npx expo start
npm test          # 12 tests: sales and stock, permissions, analytics, crop doctor, advisory
npm run typecheck
```

In development, open `exp://<host>:8081/--/dev-demo` to load a sample farm with two weeks of sales.
