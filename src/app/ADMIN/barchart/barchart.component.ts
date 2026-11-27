import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { GeneratebillService } from 'src/app/service/generatebill.service';
import { ToastNotficationService } from 'src/app/service/toast-notfication.service';

@Component({
  selector: 'app-barchart',
  templateUrl: './barchart.component.html',
  styleUrls: ['./barchart.component.scss']
})
export class BarchartComponent implements OnInit, OnDestroy {
  fromDate = ''
  toDate = ''
  today = ''
  range: 'today' | '7' | '30' | 'custom' = '7'

  loading = true
  ready = false              // flips true after data arrives -> triggers the bar grow animation

  days: { date: string; amount: number }[] = []      // revenue per day (selected range)
  items: { name: string; qty: number; amount: number }[] = []   // today's sales per item

  // animated numbers
  shown = { todayRevenue: 0, todayQty: 0, rangeRevenue: 0, avgDay: 0 }
  private raf: any

  constructor(
    private service: GeneratebillService,
    private datePipe: DatePipe,
    private toastr: ToastNotficationService
  ) { }

  ngOnInit(): void {
    this.today = this.fmt(new Date())
    this.setRange('7')
    this.loadToday()
  }

  ngOnDestroy(): void { cancelAnimationFrame(this.raf) }

  private fmt(d: Date) { return this.datePipe.transform(d, 'yyyy-MM-dd') || '' }

  // ---------- range ----------
  setRange(r: 'today' | '7' | '30') {
    const end = new Date()
    const start = new Date()
    if (r === '7') start.setDate(end.getDate() - 6)
    if (r === '30') start.setDate(end.getDate() - 29)
    this.range = r
    this.fromDate = this.fmt(start)
    this.toDate = this.fmt(end)
    this.loadRange()
  }

  onCustom() {
    this.range = 'custom'
    if (this.fromDate && this.toDate && this.fromDate <= this.toDate) this.loadRange()
  }

  // ---------- data ----------
  async loadRange() {
    this.loading = true
    this.ready = false
    const res: any = await this.service.RevenuWiseReport(this.fromDate, this.toDate).catch(err => {
      this.toastr.showError(err.message, 'Analytics')
    })
    this.loading = false
    this.days = (res?.Boolval ? res.data : []).map((r: any) => ({ date: r.date_created, amount: Number(r.TotalAmount) || 0 }))
    setTimeout(() => (this.ready = true), 60)
    this.animateNumbers()
  }

  async loadToday() {
    const res: any = await this.service.GetSaleReport().catch(err => {
      this.toastr.showError(err.message, 'Analytics')
    })
    this.items = (res?.Boolval ? res.data : [])
      .map((r: any) => ({ name: r.ItemName, qty: Number(r.SellingCount) || 0, amount: Number(r.SellingPrice) || 0 }))
      .sort((a: any, b: any) => b.amount - a.amount)
    this.animateNumbers()
  }

  // ---------- derived ----------
  get todayRevenue() { return this.items.reduce((s, i) => s + i.amount, 0) }
  get todayQty() { return this.items.reduce((s, i) => s + i.qty, 0) }
  get rangeRevenue() { return this.days.reduce((s, d) => s + d.amount, 0) }
  get avgDay() { return this.days.length ? this.rangeRevenue / this.days.length : 0 }
  get bestDay() { return [...this.days].sort((a, b) => b.amount - a.amount)[0] }
  get maxDay() { return Math.max(1, ...this.days.map(d => d.amount)) }
  get maxItem() { return Math.max(1, ...this.items.map(i => i.amount)) }

  pct(v: number, max: number) { return this.ready ? Math.max(3, (v / max) * 100) : 0 }

  // count-up animation for the KPI numbers
  private animateNumbers() {
    cancelAnimationFrame(this.raf)
    const from = { ...this.shown }
    const to = { todayRevenue: this.todayRevenue, todayQty: this.todayQty, rangeRevenue: this.rangeRevenue, avgDay: this.avgDay }
    const start = performance.now()
    const dur = 900
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / dur)
      const e = 1 - Math.pow(1 - p, 3) // ease-out
      ;(Object.keys(to) as (keyof typeof to)[]).forEach(k => (this.shown[k] = from[k] + (to[k] - from[k]) * e))
      if (p < 1) this.raf = requestAnimationFrame(step)
    }
    this.raf = requestAnimationFrame(step)
  }
}
