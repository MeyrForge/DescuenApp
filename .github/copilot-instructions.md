# DescuenApp – Copilot Instructions

## What this app does

DescuenApp is a React Native mobile app (Android-first) that helps users while grocery shopping:
1. **Calculate price** – given a list price and a discount %, shows the final price and savings.
2. **Compare products** – two-column comparison that highlights which product is a better deal, using price-per-unit when quantity is available.
3. **Cart** – accumulates products added from the other screens, persists across app restarts, shows a running total.

No internet connection required. Everything runs locally on the device.

---

## Architecture – Clean Architecture (3 layers)

```
src/
├── domain/          # Pure business logic. No React Native, no libraries.
│   ├── entities/    # Data shapes (Product, CartItem)
│   ├── usecases/    # Pure functions / business rules
│   └── repositories/# Interfaces (contracts) only
│
├── data/            # Concrete implementations of domain interfaces
│   └── repositories/# CartRepository uses AsyncStorage
│
└── presentation/    # React Native UI
    ├── screens/     # One folder per screen
    ├── components/  # Reusable UI components
    ├── viewmodels/  # State logic extracted from screens when needed
    └── navigation/  # React Navigation setup
```

### Layer rules (strict)
- `domain/` must not import from `data/`, `presentation/`, React Native, or any third-party library.
- `data/` implements interfaces defined in `domain/repositories/`.
- `presentation/` calls domain use cases directly. ViewModels are only created when a screen's state logic becomes complex enough to warrant extraction.
- Dependencies always point inward: `presentation → domain ← data`.

---

## Tech stack

| Package | Purpose |
|---|---|
| React Native 0.85 | Mobile framework (Android) |
| TypeScript | Static typing throughout |
| React Navigation (bottom tabs) | Screen navigation |
| AsyncStorage | Local cart persistence |
| uuid (v4) | Unique product IDs |

All dependencies are installed (`node_modules` exists).

---

## Code standards

### General
- Code must be self-explanatory. A reader should understand what a function does by reading it, not by reading comments about it.
- Comments are only for things that are genuinely non-obvious (e.g. a workaround, a non-trivial algorithm step, a business rule that looks wrong but isn't).
- No commented-out code, no `// TODO` left in committed files, no `console.log` left in production code.
- No over-engineering. If a problem can be solved with a plain function, don't wrap it in a class or a pattern.

### TypeScript
- Prefer `interface` for object shapes, `type` for unions and computed types.
- Avoid `any`. Use `unknown` and narrow it, or define the proper type.
- Export types/interfaces alongside the code that defines them (no separate `types.ts` barrel files unless the project grows to need it).
- Use strict null checks. Don't cast away `null`/`undefined` with `!` unless you've verified it's safe immediately above.

### SOLID (applied pragmatically)
- **S** – Each function/class has one clear responsibility.
- **O** – Extend behavior by adding new use cases or components, not by modifying existing domain logic.
- **L** – Any class implementing an interface must fully honor its contract.
- **I** – Keep interfaces small. `ICartRepository` is a good example: four focused methods.
- **D** – Screens depend on domain interfaces/use cases, not on concrete repository implementations directly.

### React Native / Presentation layer
- Screens are functional components with hooks.
- Local UI state lives in `useState`. Shared or complex state that spans multiple re-renders belongs in a ViewModel (plain object with hooks, not a class).
- Styles are defined with `StyleSheet.create` at the bottom of each file, not inline objects.
- Do not put business logic inside components. Calculation and comparison logic lives in `domain/usecases/`.
- String literals shown to the user are written in Spanish.

### Naming
- Files and folders: `PascalCase` for components/screens/classes, `camelCase` for hooks and plain modules.
- Functions: verb phrases that describe what they do (`calculateFinalPrice`, `compareProducts`).
- Booleans: `is`, `has`, `can` prefixes (`hasUnits`, `isLoading`).

---

## Key domain types

```ts
interface Product {
  id: string;
  name: string;
  price: number;           // list price
  discountPercent: number; // 0–100
  quantity?: number;       // e.g. 2 (for "2 litros")
  unitLabel?: string;      // e.g. "litros", "kg"
}

interface CartItem {
  product: Product;
  addedAt: Date;
}
```

---

## Current state

- Folder structure created.
- Domain layer implemented: `Product`, `CartItem`, `CalculatePrice`, `CompareProducts`, `ICartRepository`.
- Data layer implemented: `CartRepository` (AsyncStorage).
- Navigation skeleton in place (`AppNavigator.tsx`).
- Screens scaffolded: `CalculatePriceScreen` is the most complete. Others may be stubs.
- All dependencies installed.
