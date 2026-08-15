'use client';

import React, { useState, useEffect } from 'react';
import { useStore } from '@/store/store-context';
import { Product } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import {
  ShoppingCart,
  Package,
  Search,
  LayoutDashboard,
  Plus,
  Trash2,
  Minus,
  DollarSign,
  CreditCard,
  Coins,
  AlertTriangle,
  TrendingUp,
  Package2,
  Receipt,
  Camera,
} from 'lucide-react';
import BarcodeScannerDialog from '@/components/BarcodeScannerDialog';

function POSView() {
  const { cart, addToCart, removeFromCart, updateCartQuantity, clearCart, cartTotal, makeSale, products } = useStore();
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'other'>('cash');
  const [amountPaid, setAmountPaid] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const tax = cartTotal * 0.16;
  const total = cartTotal + tax;
  const change = paymentMethod === 'cash' && amountPaid ? Math.max(0, parseFloat(amountPaid) - total) : 0;

  const handlePayment = async () => {
    setIsProcessing(true);
    const paid = paymentMethod === 'cash' ? (parseFloat(amountPaid) || 0) : total;
    const sale = await makeSale(paymentMethod, paid);
    if (sale) {
      setShowPayment(false);
      setAmountPaid('');
      setPaymentMethod('cash');
    }
    setIsProcessing(false);
  };

  const handleQuickAdd = (product: Product) => {
    if (product.stock > 0) {
      addToCart(product);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full">
      <Card className="lg:col-span-2 flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" /> Productos
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1">
          <ScrollArea className="h-[calc(100vh-300px)]">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {products.map((product) => (
                <button
                  key={product.id}
                  onClick={() => handleQuickAdd(product)}
                  disabled={product.stock <= 0}
                  className="text-left p-3 rounded-lg border bg-card hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="font-medium text-sm truncate">{product.name}</div>
                  <div className="text-lg font-bold text-primary">${product.price.toFixed(2)}</div>
                  <Badge variant={product.stock <= product.min_stock ? 'destructive' : 'secondary'} className="mt-1">
                    Stock: {product.stock}
                  </Badge>
                </button>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" /> Carrito
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <ScrollArea className="flex-1 mb-4">
            {cart.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Carrito vacío</p>
              </div>
            ) : (
              <div className="space-y-2">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex items-center gap-2 p-2 rounded-lg bg-accent">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">{item.product.name}</div>
                      <div className="text-xs text-muted-foreground">
                        ${item.product.price.toFixed(2)} x {item.quantity}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="font-bold text-right min-w-[60px]">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>IVA (16%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <Button variant="outline" onClick={clearCart} disabled={cart.length === 0} className="flex-1">
              <Trash2 className="h-4 w-4 mr-2" /> Limpiar
            </Button>
            <Button onClick={() => setShowPayment(true)} disabled={cart.length === 0} className="flex-1">
              <DollarSign className="h-4 w-4 mr-2" /> Cobrar
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Procesar Pago</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-center py-4 bg-accent rounded-lg">
              <div className="text-sm text-muted-foreground">Total a Pagar</div>
              <div className="text-4xl font-bold">${total.toFixed(2)}</div>
            </div>

            <div className="space-y-2">
              <Label>Método de Pago</Label>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant={paymentMethod === 'cash' ? 'default' : 'outline'}
                  onClick={() => setPaymentMethod('cash')}
                >
                  <Coins className="h-4 w-4 mr-1" /> Efectivo
                </Button>
                <Button
                  variant={paymentMethod === 'card' ? 'default' : 'outline'}
                  onClick={() => setPaymentMethod('card')}
                >
                  <CreditCard className="h-4 w-4 mr-1" /> Tarjeta
                </Button>
                <Button
                  variant={paymentMethod === 'other' ? 'default' : 'outline'}
                  onClick={() => setPaymentMethod('other')}
                >
                  <DollarSign className="h-4 w-4 mr-1" /> Otro
                </Button>
              </div>
            </div>

            {paymentMethod === 'cash' && (
              <div className="space-y-2">
                <Label>Cantidad Recibida</Label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  className="text-xl"
                />
                {change > 0 && (
                  <div className="text-center p-4 bg-green-100 dark:bg-green-900 rounded-lg">
                    <div className="text-sm text-green-600 dark:text-green-400">Cambio</div>
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      ${change.toFixed(2)}
                    </div>
                  </div>
                )}
              </div>
            )}

            <Button
              size="lg"
              onClick={handlePayment}
              disabled={isProcessing || (paymentMethod === 'cash' && (!amountPaid || parseFloat(amountPaid) < total))}
              className="w-full"
            >
              {isProcessing ? 'Procesando...' : 'Completar Venta'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProductsView() {
  const { products, categories, addProduct, updateProduct, deleteProduct } = useStore();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    barcode: '',
    price: '',
    cost_price: '',
    stock: '',
    min_stock: '5',
    category_id: '',
    description: '',
  });

  const resetForm = () => {
    setFormData({
      name: '',
      barcode: '',
      price: '',
      cost_price: '',
      stock: '',
      min_stock: '5',
      category_id: '',
      description: '',
    });
  };

  const handleAdd = async () => {
    await addProduct({
      name: formData.name,
      barcode: formData.barcode || null,
      price: parseFloat(formData.price) || 0,
      cost_price: parseFloat(formData.cost_price) || 0,
      stock: parseInt(formData.stock) || 0,
      min_stock: parseInt(formData.min_stock) || 5,
      category_id: formData.category_id || null,
      description: formData.description || null,
    });
    setIsAddOpen(false);
    resetForm();
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name,
      barcode: product.barcode || '',
      price: product.price.toString(),
      cost_price: product.cost_price.toString(),
      stock: product.stock.toString(),
      min_stock: product.min_stock.toString(),
      category_id: product.category_id || '',
      description: product.description || '',
    });
    setIsEditOpen(true);
  };

  const handleUpdate = async () => {
    if (!selectedProduct) return;
    await updateProduct(selectedProduct.id, {
      name: formData.name,
      barcode: formData.barcode || null,
      price: parseFloat(formData.price) || 0,
      cost_price: parseFloat(formData.cost_price) || 0,
      stock: parseInt(formData.stock) || 0,
      min_stock: parseInt(formData.min_stock) || 5,
      category_id: formData.category_id || null,
      description: formData.description || null,
    });
    setIsEditOpen(false);
    setSelectedProduct(null);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
      await deleteProduct(id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Productos</h2>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" /> Agregar Producto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Agregar Nuevo Producto</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label>Nombre *</Label>
                <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="grid gap-2">
                <Label>Código de Barras</Label>
                <div className="flex gap-2">
                  <Input value={formData.barcode} onChange={(e) => setFormData({ ...formData, barcode: e.target.value })} />
                  <Button type="button" variant="outline" size="icon" onClick={() => setIsScannerOpen(true)}>
                    <Camera className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Precio de Venta *</Label>
                  <Input type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
                </div>
                <div className="grid gap-2">
                  <Label>Precio de Compra</Label>
                  <Input type="number" step="0.01" value={formData.cost_price} onChange={(e) => setFormData({ ...formData, cost_price: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Stock Inicial</Label>
                  <Input type="number" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: e.target.value })} />
                </div>
                <div className="grid gap-2">
                  <Label>Stock Mínimo</Label>
                  <Input type="number" value={formData.min_stock} onChange={(e) => setFormData({ ...formData, min_stock: e.target.value })} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Categoría</Label>
                <Select value={formData.category_id} onValueChange={(v) => setFormData({ ...formData, category_id: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Descripción</Label>
                <Input value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
              </div>
              <Button onClick={handleAdd} disabled={!formData.name || !formData.price}>
                Guardar Producto
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {products.map((product) => (
          <Card key={product.id}>
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex-1">
                <div className="font-bold">{product.name}</div>
                <div className="text-sm text-muted-foreground">
                  {product.barcode && <span>Código: {product.barcode}</span>}
                  {product.category && <span> • {product.category.name}</span>}
                </div>
                <div className="flex gap-2 mt-1">
                  <Badge variant={product.stock <= product.min_stock ? 'destructive' : 'secondary'}>
                    Stock: {product.stock}
                  </Badge>
                </div>
              </div>
              <div className="text-right mr-4">
                <div className="text-2xl font-bold text-primary">${product.price.toFixed(2)}</div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleEdit(product)}>
                  Editar
                </Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(product.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Producto</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
              <div className="grid gap-2">
                <Label>Nombre *</Label>
                <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="grid gap-2">
                <Label>Código de Barras</Label>
                <div className="flex gap-2">
                  <Input value={formData.barcode} onChange={(e) => setFormData({ ...formData, barcode: e.target.value })} />
                  <Button type="button" variant="outline" size="icon" onClick={() => setIsScannerOpen(true)}>
                    <Camera className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Precio de Venta *</Label>
                  <Input type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
                </div>
                <div className="grid gap-2">
                  <Label>Precio de Compra</Label>
                  <Input type="number" step="0.01" value={formData.cost_price} onChange={(e) => setFormData({ ...formData, cost_price: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Stock</Label>
                  <Input type="number" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: e.target.value })} />
                </div>
                <div className="grid gap-2">
                  <Label>Stock Mínimo</Label>
                  <Input type="number" value={formData.min_stock} onChange={(e) => setFormData({ ...formData, min_stock: e.target.value })} />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Categoría</Label>
                <Select value={formData.category_id} onValueChange={(v) => setFormData({ ...formData, category_id: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Descripción</Label>
                <Input value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
              </div>
              <Button onClick={handleUpdate} disabled={!formData.name || !formData.price}>
                Actualizar Producto
              </Button>
            </div>
        </DialogContent>
      </Dialog>

      <BarcodeScannerDialog
        open={isScannerOpen}
        onOpenChange={setIsScannerOpen}
        onDetected={(code) => setFormData((prev) => ({ ...prev, barcode: code }))}
      />
    </div>
  );
}

function SearchView() {
  const { searchProducts, addToCart } = useStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    const products = await searchProducts(query);
    setResults(products);
    setIsSearching(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearch();
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold flex items-center gap-2">
        <Search className="h-6 w-6" /> Buscar Productos
      </h2>

      <div className="flex gap-2">
        <Input
          placeholder="Buscar por nombre o código de barras..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="text-lg"
        />
      </div>

      <div className="text-sm text-muted-foreground">
        Escribe el nombre del producto o pasa el código de barras para buscar
      </div>

      {isSearching ? (
        <div className="text-center py-8">Buscando...</div>
      ) : results.length > 0 ? (
        <div className="grid gap-3">
          {results.map((product) => (
            <Card key={product.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex-1">
                  <div className="font-bold text-lg">{product.name}</div>
                  {product.barcode && (
                    <div className="text-sm text-muted-foreground">Código: {product.barcode}</div>
                  )}
                  <div className="flex gap-2 mt-1">
                    <Badge variant={product.stock <= product.min_stock ? 'destructive' : 'secondary'}>
                      Stock: {product.stock}
                    </Badge>
                    {product.category && <Badge variant="outline">{product.category.name}</Badge>}
                  </div>
                </div>
                <div className="text-right mr-4">
                  <div className="text-2xl font-bold text-primary">${product.price.toFixed(2)}</div>
                </div>
                <Button onClick={() => addToCart(product)} disabled={product.stock <= 0}>
                  <Plus className="h-4 w-4 mr-2" /> Agregar
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : query ? (
        <div className="text-center py-8 text-muted-foreground">
          <Search className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p>No se encontraron productos</p>
        </div>
      ) : null}
    </div>
  );
}

function DashboardView() {
  const { stats, todaySales, fetchStats, fetchTodaySales } = useStore();

  useEffect(() => {
    fetchStats();
    fetchTodaySales();
  }, [fetchStats, fetchTodaySales]);

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold flex items-center gap-2">
        <LayoutDashboard className="h-6 w-6" /> Panel de Control
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Ventas del Día</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalSales.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">{stats.salesCount} ventas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total de Productos</CardTitle>
            <Package2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProducts}</div>
            <p className="text-xs text-muted-foreground">productos activos</p>
          </CardContent>
        </Card>

        <Card className={stats.lowStockProducts > 0 ? 'border-orange-500' : ''}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Stock Bajo</CardTitle>
            <AlertTriangle className={`h-4 w-4 ${stats.lowStockProducts > 0 ? 'text-orange-500' : 'text-muted-foreground'}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.lowStockProducts}</div>
            <p className="text-xs text-muted-foreground">productos con stock bajo</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Ventas Hoy</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.salesCount}</div>
            <p className="text-xs text-muted-foreground">transacciones</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ventas Recientes</CardTitle>
        </CardHeader>
        <CardContent>
          {todaySales.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Receipt className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No hay ventas registradas hoy</p>
            </div>
          ) : (
            <div className="space-y-2">
              {todaySales.slice(0, 10).map((sale) => (
                <div key={sale.id} className="flex items-center justify-between p-3 rounded-lg bg-accent">
                  <div>
                    <div className="font-medium">Venta #{sale.id.slice(0, 8)}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(sale.created_at).toLocaleTimeString('es-MX')}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">${sale.total.toFixed(2)}</div>
                    <Badge variant="outline" className="text-xs">
                      {sale.payment_method === 'cash' ? 'Efectivo' : sale.payment_method === 'card' ? 'Tarjeta' : 'Otro'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function StoreApp() {
  const { fetchProducts, fetchCategories } = useStore();

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Tienda de Conveniencia</h1>
          <p className="text-muted-foreground">Sistema de Punto de Venta</p>
        </div>

        <Tabs defaultValue="pos" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="pos" className="gap-2">
              <ShoppingCart className="h-4 w-4" /> Caja
            </TabsTrigger>
            <TabsTrigger value="products" className="gap-2">
              <Package className="h-4 w-4" /> Productos
            </TabsTrigger>
            <TabsTrigger value="search" className="gap-2">
              <Search className="h-4 w-4" /> Buscar
            </TabsTrigger>
            <TabsTrigger value="dashboard" className="gap-2">
              <LayoutDashboard className="h-4 w-4" /> Dashboard
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pos">
            <POSView />
          </TabsContent>
          <TabsContent value="products">
            <ProductsView />
          </TabsContent>
          <TabsContent value="search">
            <SearchView />
          </TabsContent>
          <TabsContent value="dashboard">
            <DashboardView />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
