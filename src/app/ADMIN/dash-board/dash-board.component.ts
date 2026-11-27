import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { GeneratebillService } from 'src/app/service/generatebill.service';
import { ToastNotficationService } from 'src/app/service/toast-notfication.service';

interface Bill {
  billNo: string; date: string; time?: string; paymentMode?: string; totalAmount: number; itemDet?: any[]; status?: string;
}

@Component({
  selector: 'app-dash-board',
  templateUrl: './dash-board.component.html',
  styleUrls: ['./dash-board.component.scss']
})
export class DashBoardComponent implements OnInit, OnDestroy {
  Formname = 'ADMIN DASHBOARD'
  name = 'Admin'
  today = new Date()

  loading = true
  ready = false                 // triggers the bar-grow animation
  bills: Bill[] = []
  all: Bill[] = []

  shown = { count: 0, sales: 0, paid: 0, pending: 0 }   // animated numbers
  private raf: any

  // shortcuts (unchanged routes)
  cards = [
    { title: 'Billing', text: 'Create a new bill', icon: 'fa-receipt', link: '/Bill' },
    { title: 'Items', text: 'Item master & pricing', icon: 'fa-boxes-stacked', link: '/AddItemList' },
    { title: 'Employees', text: 'Staff & access', icon: 'fa-users', link: '/AddEmployeeList' },
    { title: 'Sales report', text: 'Date-wise bill details', icon: 'fa-file-lines', link: '/Report' },
    { title: 'Analytics', text: 'Revenue breakdown', icon: 'fa-chart-column', link: '/bar' },
    { title: 'Add item', text: 'New product', icon: 'fa-circle-plus', link: '/Add-Item/0' },
  ]

  constructor(
    private service: GeneratebillService,
    private toastr: ToastNotficationService,
    private datePipe: DatePipe
  ) {
    try {
      const u = JSON.parse(localStorage.getItem('user') || 'null')
      if (u?.EName) this.name = u.EName
    } catch { }
  }

  ngOnInit(): void { this.load() }
  ngOnDestroy(): void { cancelAnimationFrame(this.raf) }

  async load() {
    this.loading = true
    const res: any = await this.service.GetAllBills().catch(err => {
      this.toastr.showError(err.message, this.Formname)
    })
    this.loading = false
    this.all = res?.Boolval ? (res.data || []) : []
    this.bills = this.all.filter(b => b.status !== 'Cancelled')   // cancelled bills do not count as sales
    setTimeout(() => (this.ready = true), 80)
    this.animate()
  }

  // ---------- numbers ----------
  private num(v: any) { return Number(v) || 0 }
  get totalBills() { return this.bills.length }
  get totalSales() { return this.bills.reduce((s, b) => s + this.num(b.totalAmount), 0) }
  // a bill is paid once a payment mode is recorded; otherwise it is pending
  get paidAmount() { return this.bills.filter(b => !!b.paymentMode).reduce((s, b) => s + this.num(b.totalAmount), 0) }
  get pendingAmount() { return this.bills.filter(b => !b.paymentMode).reduce((s, b) => s + this.num(b.totalAmount), 0) }
  get paidPct() { return this.totalSales ? Math.round(this.paidAmount / this.totalSales * 100) : 0 }
  get recent() {
    return [...this.bills].sort((a, b) => +new Date(b.date) - +new Date(a.date) || String(b.billNo).localeCompare(String(a.billNo))).slice(0, 6)
  }

  // last 6 months revenue
  get months() {
    const out: { key: string; label: string; amount: number }[] = []
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      out.push({ key: this.datePipe.transform(d, 'yyyy-MM') || '', label: this.datePipe.transform(d, 'MMM') || '', amount: 0 })
    }
    this.bills.forEach(b => {
      const k = this.datePipe.transform(b.date, 'yyyy-MM')
      const m = out.find(x => x.key === k)
      if (m) m.amount += this.num(b.totalAmount)
    })
    return out
  }
  get maxMonth() { return Math.max(1, ...this.months.map(m => m.amount)) }

  // sales overview by payment mode
  get modes() {
    const defs = [
      { key: 'upi', label: 'UPI', icon: 'fa-qrcode', tone: 'm' },
      { key: 'cash', label: 'Cash', icon: 'fa-money-bill-wave', tone: 'l' },
      { key: 'card', label: 'Card', icon: 'fa-credit-card', tone: 't' },
    ]
    return defs.map(d => {
      const list = this.bills.filter(b => String(b.paymentMode || '').toLowerCase() === d.key)
      const amount = list.reduce((s, b) => s + this.num(b.totalAmount), 0)
      return { ...d, count: list.length, amount, pct: this.totalSales ? Math.round(amount / this.totalSales * 100) : 0 }
    })
  }

  h(v: number, max: number) { return this.ready ? Math.max(v > 0 ? 4 : 0, (v / max) * 100) : 0 }

  statusOf(b: Bill) { return b.paymentMode ? 'Paid' : 'Pending' }
  lines(b: Bill) { return (b.itemDet || []).reduce((s, l) => s + this.num(l.quantity), 0) }

  private animate() {
    cancelAnimationFrame(this.raf)
    const from = { ...this.shown }
    const to = { count: this.totalBills, sales: this.totalSales, paid: this.paidAmount, pending: this.pendingAmount }
    const start = performance.now()
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / 900)
      const e = 1 - Math.pow(1 - p, 3)
      ;(Object.keys(to) as (keyof typeof to)[]).forEach(k => (this.shown[k] = from[k] + (to[k] - from[k]) * e))
      if (p < 1) this.raf = requestAnimationFrame(step)
    }
    this.raf = requestAnimationFrame(step)
  }
}
