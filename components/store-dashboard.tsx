'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Boxes,
  CloudRain,
  History,
  LayoutDashboard,
  PackagePlus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

type Product = { id: number; name: string; category: string; price: number; stock: number }
type Order = { id: string; product: string; quantity: number; total: number; date: string }
type CashEntry = { id: string; type: 'in' | 'out'; note: string; amount: number; date: string }

const seedProducts: Product[] = [
  { id: 1, name: 'Basmati Rice 5kg', category: 'Groceries', price: 480, stock: 18 },
  { id: 2, name: 'Mustard Oil 1L', category: 'Groceries', price: 165, stock: 32 },
  { id: 3, name: 'Bathing Soap', category: 'Personal care', price: 42, stock: 8 },
  { id: 4, name: 'Tea Leaves 250g', category: 'Beverages', price: 110, stock: 24 },
  { id: 5, name: 'Biscuits Family Pack', category: 'Snacks', price: 65, stock: 5 },
]

const money = (amount: number) => `Rs. ${amount.toLocaleString('en-IN')}`
const dateLabel = (date: string) => new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })

export function StoreDashboard() {
  const [products, setProducts] = useState<Product[]>(seedProducts)
  const [orders, setOrders] = useState<Order[]>([
    { id: 'BR-1042', product: 'Basmati Rice 5kg', quantity: 1, total: 480, date: new Date().toISOString() },
    { id: 'BR-1041', product: 'Tea Leaves 250g', quantity: 2, total: 220, date: new Date(Date.now() - 86400000).toISOString() },
    { id: 'BR-1040', product: 'Mustard Oil 1L', quantity: 1, total: 165, date: new Date(Date.now() - 172800000).toISOString() },
  ])
  const [cashEntries, setCashEntries] = useState<CashEntry[]>([
    { id: 'c1', type: 'in', note: 'Opening cash', amount: 12500, date: new Date().toISOString() },
  ])
  const [activeTab, setActiveTab] = useState<'overview' | 'catalogue' | 'cash' | 'orders'>('overview')
  const [search, setSearch] = useState('')
  const [showProductForm, setShowProductForm] = useState(false)
  const [showSaleForm, setShowSaleForm] = useState(false)
  const [showCashForm, setShowCashForm] = useState(false)
  const [productForm, setProductForm] = useState({ name: '', category: 'Groceries', price: '', stock: '' })
  const [saleForm, setSaleForm] = useState({ productId: String(seedProducts[0].id), quantity: '1' })
  const [cashForm, setCashForm] = useState({ type: 'in' as 'in' | 'out', note: '', amount: '' })

  useEffect(() => {
    const saved = window.localStorage.getItem('blue-rain-store')
    if (saved) {
      const data = JSON.parse(saved)
      setProducts(data.products ?? seedProducts)
      setOrders(data.orders ?? [])
      setCashEntries(data.cashEntries ?? [])
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem('blue-rain-store', JSON.stringify({ products, orders, cashEntries }))
  }, [products, orders, cashEntries])

  const totalSales = orders.reduce((sum, order) => sum + order.total, 0)
  const cashBalance = cashEntries.reduce((sum, entry) => sum + (entry.type === 'in' ? entry.amount : -entry.amount), 0)
  const lowStock = products.filter((product) => product.stock <= 8)
  const filteredProducts = products.filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(search.toLowerCase()))

  const addProduct = (event: React.FormEvent) => {
    event.preventDefault()
    if (!productForm.name || !productForm.price || !productForm.stock) return
    setProducts((current) => [...current, { id: Date.now(), name: productForm.name, category: productForm.category, price: Number(productForm.price), stock: Number(productForm.stock) }])
    setProductForm({ name: '', category: 'Groceries', price: '', stock: '' })
    setShowProductForm(false)
  }

  const addSale = (event: React.FormEvent) => {
    event.preventDefault()
    const product = products.find((item) => item.id === Number(saleForm.productId))
    const quantity = Number(saleForm.quantity)
    if (!product || quantity < 1 || quantity > product.stock) return
    setProducts((current) => current.map((item) => item.id === product.id ? { ...item, stock: item.stock - quantity } : item))
    setOrders((current) => [{ id: `BR-${1043 + current.length}`, product: product.name, quantity, total: product.price * quantity, date: new Date().toISOString() }, ...current])
    setCashEntries((current) => [{ id: `c-${Date.now()}`, type: 'in', note: `Sale: ${product.name}`, amount: product.price * quantity, date: new Date().toISOString() }, ...current])
    setShowSaleForm(false)
    setActiveTab('orders')
  }

  const addCash = (event: React.FormEvent) => {
    event.preventDefault()
    if (!cashForm.note || !cashForm.amount) return
    setCashEntries((current) => [{ id: `c-${Date.now()}`, type: cashForm.type, note: cashForm.note, amount: Number(cashForm.amount), date: new Date().toISOString() }, ...current])
    setCashForm({ type: 'in', note: '', amount: '' })
    setShowCashForm(false)
  }

  const nav = [
    { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
    { id: 'catalogue' as const, label: 'Product catalogue', icon: Boxes },
    { id: 'cash' as const, label: 'Cash book', icon: Banknote },
    { id: 'orders' as const, label: 'Order history', icon: History },
  ]

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen max-w-[1500px] flex-col lg:flex-row">
        <aside className="flex w-full flex-col border-b border-border bg-card px-5 py-5 lg:w-64 lg:border-b-0 lg:border-r lg:px-6 lg:py-7">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm"><CloudRain data-icon="inline-start" /></div>
            <div><p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">Blue Rain</p><h1 className="font-serif text-lg font-semibold leading-tight">General Store</h1></div>
          </div>
          <p className="mt-10 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">Manage your shop</p>
          <nav className="mt-3 flex gap-2 overflow-x-auto lg:flex-col">
            {nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setActiveTab(id)} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${activeTab === id ? 'bg-accent text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}><Icon data-icon="inline-start" />{label}</button>)}
          </nav>
          <div className="mt-auto hidden rounded-2xl bg-muted p-4 lg:block"><p className="text-xs font-semibold text-primary">Local-first workspace</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Your shop data stays in this browser.</p></div>
        </aside>

        <section className="flex-1 px-5 py-6 sm:px-8 lg:px-10 lg:py-9">
          <header className="flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">Good morning, shopkeeper</p><h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Keep the shelves moving.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">A clear view of sales, stock, and cash for Blue Rain General Store.</p></div>
            <div className="flex gap-2"><Button variant="outline" onClick={() => setShowCashForm(true)}><Banknote data-icon="inline-start" />Cash entry</Button><Button onClick={() => setShowSaleForm(true)}><ShoppingCart data-icon="inline-start" />New sale</Button></div>
          </header>

          {activeTab === 'overview' && <Overview totalSales={totalSales} cashBalance={cashBalance} lowStock={lowStock.length} orders={orders.length} onSale={() => setShowSaleForm(true)} onCatalogue={() => setActiveTab('catalogue')} />}
          {activeTab === 'catalogue' && <Catalogue products={filteredProducts} search={search} setSearch={setSearch} onAdd={() => setShowProductForm(true)} onDelete={(id) => setProducts((current) => current.filter((product) => product.id !== id))} />}
          {activeTab === 'cash' && <CashBook entries={cashEntries} balance={cashBalance} onAdd={() => setShowCashForm(true)} />}
          {activeTab === 'orders' && <Orders orders={orders} />}

          <footer className="mt-12 border-t border-border pt-5 text-xs text-muted-foreground">© {new Date().getFullYear()} Niladwaj Datta · Blue Rain General Store</footer>
        </section>
      </div>

      {showProductForm && <Modal title="Add product" onClose={() => setShowProductForm(false)}><form onSubmit={addProduct} className="flex flex-col gap-4"><Field label="Product name"><input required value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} placeholder="e.g. Sugar 1kg" /></Field><div className="grid grid-cols-2 gap-3"><Field label="Category"><select value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}><option>Groceries</option><option>Personal care</option><option>Beverages</option><option>Snacks</option><option>Household</option></select></Field><Field label="Stock"><input required type="number" min="0" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} placeholder="0" /></Field></div><Field label="Selling price"><input required type="number" min="0" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} placeholder="Rs. 0" /></Field><Button type="submit">Save product</Button></form></Modal>}
      {showSaleForm && <Modal title="Record a sale" onClose={() => setShowSaleForm(false)}><form onSubmit={addSale} className="flex flex-col gap-4"><Field label="Product"><select value={saleForm.productId} onChange={(e) => setSaleForm({ ...saleForm, productId: e.target.value })}>{products.map((product) => <option key={product.id} value={product.id}>{product.name} · {money(product.price)} · {product.stock} left</option>)}</select></Field><Field label="Quantity"><input required type="number" min="1" value={saleForm.quantity} onChange={(e) => setSaleForm({ ...saleForm, quantity: e.target.value })} /></Field><Button type="submit">Complete sale</Button></form></Modal>}
      {showCashForm && <Modal title="Add cash entry" onClose={() => setShowCashForm(false)}><form onSubmit={addCash} className="flex flex-col gap-4"><Field label="Entry type"><select value={cashForm.type} onChange={(e) => setCashForm({ ...cashForm, type: e.target.value as 'in' | 'out' })}><option value="in">Cash in</option><option value="out">Cash out</option></select></Field><Field label="Note"><input required value={cashForm.note} onChange={(e) => setCashForm({ ...cashForm, note: e.target.value })} placeholder="e.g. Supplier payment" /></Field><Field label="Amount"><input required type="number" min="1" value={cashForm.amount} onChange={(e) => setCashForm({ ...cashForm, amount: e.target.value })} placeholder="Rs. 0" /></Field><Button type="submit">Save entry</Button></form></Modal>}
    </main>
  )
}

function Overview({ totalSales, cashBalance, lowStock, orders, onSale, onCatalogue }: { totalSales: number; cashBalance: number; lowStock: number; orders: number; onSale: () => void; onCatalogue: () => void }) {
  return <div className="mt-8 flex flex-col gap-8"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[["Today's sales", money(totalSales), TrendingUp, 'Since opening'], ['Cash in hand', money(cashBalance), Banknote, 'Current balance'], ['Low stock', String(lowStock), Boxes, 'Needs attention'], ['Orders tracked', String(orders), History, 'All time']].map(([label, value, Icon, hint]) => <div key={String(label)} className="rounded-2xl border border-border bg-card p-5"><div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{label}</p><Icon className="text-primary" /></div><p className="mt-5 font-serif text-3xl font-semibold">{value}</p><p className="mt-1 text-xs text-muted-foreground">{hint}</p></div>)}</div><div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]"><div className="rounded-2xl bg-primary p-6 text-primary-foreground sm:p-8"><p className="font-mono text-xs uppercase tracking-[0.18em] text-primary-foreground/70">Quick counter</p><h3 className="mt-3 max-w-md font-serif text-3xl font-semibold">Turn a busy counter into a simple record.</h3><p className="mt-3 max-w-md text-sm leading-6 text-primary-foreground/75">Record a sale, reduce stock automatically, and keep your cash book up to date in one flow.</p><div className="mt-7 flex flex-wrap gap-3"><Button variant="secondary" onClick={onSale}>Record a sale <ArrowUpRight data-icon="inline-end" /></Button><Button variant="ghost" onClick={onCatalogue} className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">View catalogue</Button></div></div><div className="rounded-2xl border border-border bg-card p-6"><div className="flex items-center justify-between"><div><p className="text-sm font-semibold">Today&apos;s rhythm</p><p className="mt-1 text-xs text-muted-foreground">A quick health check</p></div><CloudRain className="text-primary" /></div><div className="mt-7 flex items-end gap-2"><div className="h-20 flex-1 rounded-t-lg bg-accent" /><div className="h-28 flex-1 rounded-t-lg bg-accent" /><div className="h-24 flex-1 rounded-t-lg bg-accent" /><div className="h-36 flex-1 rounded-t-lg bg-primary" /><div className="h-30 flex-1 rounded-t-lg bg-accent" /></div><div className="mt-3 flex justify-between font-mono text-[10px] uppercase text-muted-foreground"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span></div></div></div></div>
}

function Catalogue({ products, search, setSearch, onAdd, onDelete }: { products: Product[]; search: string; setSearch: (value: string) => void; onAdd: () => void; onDelete: (id: number) => void }) {
  return <div className="mt-8"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">Stock room</p><h3 className="mt-2 font-serif text-3xl font-semibold">Product catalogue</h3></div><Button onClick={onAdd}><PackagePlus data-icon="inline-start" />Add product</Button></div><div className="relative mt-6 max-w-md"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products or categories" className="w-full rounded-xl border border-input bg-card py-2.5 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" /></div><div className="mt-5 overflow-hidden rounded-2xl border border-border bg-card"><div className="hidden grid-cols-[1.4fr_1fr_0.7fr_0.7fr_40px] gap-4 border-b border-border bg-muted px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground md:grid"><span>Product</span><span>Category</span><span>Price</span><span>Stock</span><span /></div>{products.map((product) => <div key={product.id} className="grid gap-3 border-b border-border px-5 py-4 last:border-0 md:grid-cols-[1.4fr_1fr_0.7fr_0.7fr_40px] md:items-center md:gap-4"><div><p className="font-medium">{product.name}</p><p className="mt-1 text-xs text-muted-foreground md:hidden">{product.category} · {money(product.price)}</p></div><p className="hidden text-sm text-muted-foreground md:block">{product.category}</p><p className="text-sm md:block">{money(product.price)}</p><p className={`text-sm font-semibold ${product.stock <= 8 ? 'text-destructive' : 'text-primary'}`}>{product.stock} units</p><button aria-label={`Delete ${product.name}`} onClick={() => onDelete(product.id)} className="text-muted-foreground hover:text-destructive"><Trash2 /></button></div>)}</div></div>
}

function CashBook({ entries, balance, onAdd }: { entries: CashEntry[]; balance: number; onAdd: () => void }) { return <div className="mt-8"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">Money movement</p><h3 className="mt-2 font-serif text-3xl font-semibold">Cash book</h3></div><Button onClick={onAdd}><Plus data-icon="inline-start" />Cash entry</Button></div><div className="mt-6 rounded-2xl bg-accent p-6"><p className="text-sm text-muted-foreground">Current cash balance</p><p className="mt-2 font-serif text-4xl font-semibold text-primary">{money(balance)}</p></div><div className="mt-5 overflow-hidden rounded-2xl border border-border bg-card">{entries.map((entry) => <div key={entry.id} className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 last:border-0"><div className="flex items-center gap-3"><div className={`grid size-9 place-items-center rounded-full ${entry.type === 'in' ? 'bg-accent text-primary' : 'bg-muted text-muted-foreground'}`}>{entry.type === 'in' ? <ArrowDownLeft /> : <ArrowUpRight />}</div><div><p className="text-sm font-medium">{entry.note}</p><p className="text-xs text-muted-foreground">{dateLabel(entry.date)}</p></div></div><p className={`font-mono text-sm font-semibold ${entry.type === 'in' ? 'text-primary' : 'text-destructive'}`}>{entry.type === 'in' ? '+' : '-'}{money(entry.amount)}</p></div>)}</div></div> }
function Orders({ orders }: { orders: Order[] }) { return <div className="mt-8"><p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">Sales trail</p><h3 className="mt-2 font-serif text-3xl font-semibold">Order history</h3><div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">{orders.map((order) => <div key={order.id} className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between last:border-0"><div><p className="font-medium">{order.product}</p><p className="mt-1 text-xs text-muted-foreground">{order.id} · {dateLabel(order.date)} · Qty {order.quantity}</p></div><p className="font-mono text-sm font-semibold text-primary">{money(order.total)}</p></div>)}</div></div> }
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) { return <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/30 p-4"><div role="dialog" aria-modal="true" className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"><div className="flex items-center justify-between"><h3 className="font-serif text-2xl font-semibold">{title}</h3><button onClick={onClose} aria-label="Close dialog" className="text-muted-foreground hover:text-foreground"><X /></button></div><div className="mt-6">{children}</div></div></div> }
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="flex flex-col gap-2 text-sm font-medium">{label}{children}</label> }
