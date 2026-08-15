# Tienda de Conveniencia - Sistema POS

Sistema completo de punto de venta para tienda de conveniencia con gestión de productos, búsqueda por nombre/código de barras, visualización de precios y registro de ventas.

## Tech Stack

- **Framework:** Next.js 15
- **UI:** shadcn/ui + Tailwind CSS
- **Database:** PostgreSQL (via Supabase/nubase)
- **Icons:** Lucide React

## Estructura del Proyecto

```
src/
├── app/
│   ├── page.tsx          # Página principal con StoreProvider
│   └── ...
├── components/
│   └── StoreApp.tsx     # Componente principal de la aplicación
├── store/
│   └── store-context.tsx # Context y estado global
├── integrations/
│   └── supabase/        # Cliente de base de datos
└── types/
    └── index.ts         # Tipos TypeScript
```

## Base de Datos

### Tablas

- **categories** - Categorías de productos (Bebidas, Snacks, Dulces, Cigarrillos, Varios)
- **products** - Productos con nombre, código de barras, precio, stock
- **sales** - Ventas registradas con método de pago
- **sale_items** - Detalle de productos vendidos

### Esquema de Productos

```sql
products (
  id UUID PRIMARY KEY,
  name VARCHAR(200),
  barcode VARCHAR(50) UNIQUE,
  description TEXT,
  price DECIMAL(10,2),
  cost_price DECIMAL(10,2),
  stock INTEGER,
  min_stock INTEGER,
  category_id UUID REFERENCES categories,
  is_active BOOLEAN
)
```

## Funcionalidades

### 1. Punto de Venta (Caja)
- Vista de cuadrícula de productos
- Agregar productos al carrito
- Ajustar cantidades
- Cálculo automático de subtotal, IVA (16%) y total
- Procesamiento de pago (efectivo, tarjeta, otro)
- Cálculo de cambio automático

### 2. Gestión de Productos
- Agregar nuevos productos
- Editar productos existentes
- Eliminar productos (soft delete)
- Categorización por categoría
- Control de stock

### 3. Búsqueda
- Búsqueda por nombre del producto
- Búsqueda por código de barras
- Resultados en tiempo real

### 4. Panel de Control (Dashboard)
- Total de ventas del día
- Cantidad de productos vendidos
- Alertas de stock bajo
- Lista de ventas recientes

## Mantenimiento

- 2026-08-15: Creación inicial del sistema POS con todas las funcionalidades principales
