# DescuenApp

**Asistente de compras para el supermercado.**  
Calculá precios con descuento, compará productos y llevá un carrito de lo que vas a comprar, todo desde tu celular.

---

## Objetivo

DescuenApp nace de una necesidad cotidiana: en el supermercado es difícil saber rápidamente si un producto con descuento conviene más que otro, o cuánto te va a salir algo que tiene un porcentaje de rebaja. La app resuelve eso de forma simple y sin conexión a internet.

---

## Funcionalidades

### 1. Calcular precio
Ingresás el **nombre del producto**, su **precio de lista** y el **porcentaje de descuento**, y la app te muestra:
- El ahorro en pesos
- El **precio final** a pagar

También podés agregar el producto al carrito desde esta pantalla.

**Ejemplo de uso:**  
Rollo de cocina x3 → precio lista $5.000 → descuento 20% → **precio final $4.000**

---

### 2. Comparar precio
Pantalla de dos columnas para comparar dos productos simultáneamente. Por cada producto podés ingresar:
- Nombre
- Precio de lista
- Porcentaje de descuento
- Cantidad / tamaño (ej: 2 para "2 litros")
- Unidad (ej: "litros", "kg")

La app calcula automáticamente:
- El **precio final** de cada producto
- El **precio por unidad** (por litro, por kg, etc.) si ingresaste cantidad
- Un **indicador de cuál conviene más**, priorizando el precio por unidad cuando hay datos de cantidad (no solo el precio total)

Cada producto tiene un botón para **agregar al carrito**.

**Ejemplo de uso:**  
Citric 2L a $3.000 con 30% off → $2.100 → $1.050/litro  
Citric 1.5L a $2.200 con 0% off → $2.200 → $1.467/litro  
→ **Conviene el de 2 litros** (aunque cuesta más en total, rinde más por litro)

---

### 3. Ver carrito
Lista de todos los productos que fuiste agregando durante la recorrida del supermercado, ordenados por orden de adición. Muestra:

| Producto | Precio de lista | Descuento | Total |
|----------|----------------|-----------|-------|
| Citric 2L | $3.000 | 30% | $2.100 |
| Coca Cola 2L | $4.500 | 15% | $3.825 |
| Galletitas Oreo | $1.800 | 10% | $1.620 |
| | | **Total a pagar:** | **$7.545** |

Funcionalidades del carrito:
- **Total acumulado** al pie de la lista
- **Eliminar producto** individual (mantener presionado)
- **Vaciar carrito** completo

El carrito persiste aunque cierres la app (guardado en el dispositivo).

---

## Arquitectura

La app sigue el patrón **Clean Architecture** en tres capas:

```
src/
├── domain/                        # Lógica de negocio pura (sin frameworks)
│   ├── entities/
│   │   └── Product.ts             # Tipos: Product, CartItem
│   ├── usecases/
│   │   ├── CalculatePrice.ts      # calculateFinalPrice, calculatePricePerUnit
│   │   └── CompareProducts.ts     # compareProducts → BetterProductResult
│   └── repositories/
│       └── ICartRepository.ts     # Interfaz del carrito
│
├── data/                          # Implementaciones concretas
│   └── repositories/
│       └── CartRepository.ts      # Persistencia con AsyncStorage
│
└── presentation/                  # UI (React Native)
    ├── screens/
    │   ├── Home/                  # Menú principal
    │   ├── CalculatePrice/        # Pantalla calcular precio
    │   ├── ComparePrice/          # Pantalla comparar precios
    │   └── Cart/                  # Pantalla carrito
    └── navigation/
        └── AppNavigator.tsx       # Navegación por tabs
```

### Reglas de la arquitectura
- El **dominio** no importa nada de React Native ni de librerías externas
- La **capa de datos** implementa las interfaces del dominio
- La **presentación** consume casos de uso del dominio directamente (sin capa de ViewModel extra, por simplicidad)

---

## Stack tecnológico

| Tecnología | Uso |
|-----------|-----|
| React Native 0.85 | Framework mobile (Android) |
| TypeScript | Tipado estático |
| AsyncStorage | Persistencia local del carrito |
| React Navigation | Navegación por tabs |
| uuid | Generación de IDs únicos |

---

## Cómo correr la app

### Requisitos
- Node.js >= 18
- JDK 17
- Android SDK con `ANDROID_HOME` configurado
- Dispositivo Android con depuración USB activada **o** emulador AVD

### Comandos

```bash
# Instalar dependencias
npm install

# Correr en Android (dispositivo o emulador)
npx react-native run-android

# Generar APK de debug
cd android && ./gradlew assembleDebug

# Generar APK de release (requiere keystore configurado)
cd android && ./gradlew assembleRelease
```

La APK de debug se genera en:  
`android/app/build/outputs/apk/debug/app-debug.apk`

