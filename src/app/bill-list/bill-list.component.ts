import { Component, OnInit } from '@angular/core';
import { GeneratebillService } from '../service/generatebill.service';
import { ToastNotficationService } from '../service/toast-notfication.service';
import Swal from 'sweetalert2';

interface BillRow {
  billNo: string; date: string; time?: string; paymentMode?: string; cash?: number; balance?: number;
  totalAmount: number; status?: string; itemDet?: any[]; cancelReason?: string; cancelledAt?: string;
}

@Component({
  selector: 'app-bill-list',
  templateUrl: './bill-list.component.html',
  styleUrls: ['./bill-list.component.scss']
})
export class BillListComponent implements OnInit {
  Formname = 'BILL LIST'
  bills: BillRow[] = []
  loading = true

  // filters + paging
  search = ''
  statusFilter: 'All' | 'Active' | 'Cancelled' = 'All'
  fromDate = ''
  toDate = ''
  page = 1
  pageSize = 10
  expanded = ''                 // bill number whose items are shown

  // change-payment dialog
  editing: BillRow | null = null
  newMode = ''
  newCash: any = ''
  saving = false

  constructor(
    private service: GeneratebillService,
    private toastr: ToastNotficationService
  ) { }

  ngOnInit(): void { this.load() }

  private user() {
    try { return JSON.parse(localStorage.getItem('user') || 'null')?.EName || 'user' } catch { return 'user' }
  }

  async load() {
    this.loading = true
    const res: any = await this.service.GetAllBills().catch(err => {
      this.toastr.showError(err.message, this.Formname)
    })
    this.loading = false
    this.bills = res?.Boolval ? (res.data || []) : []
  }

  // ---------- list ----------
  isCancelled(b: BillRow) { return b.status === 'Cancelled' }

  get filtered(): BillRow[] {
    const q = this.search.trim().toLowerCase()
    return this.bills.filter(b => {
      if (this.statusFilter === 'Cancelled' && !this.isCancelled(b)) return false
      if (this.statusFilter === 'Active' && this.isCancelled(b)) return false
      const d = String(b.date || '').substring(0, 10)
      if (this.fromDate && d < this.fromDate) return false
      if (this.toDate && d > this.toDate) return false
      return !q || [b.billNo, b.paymentMode, b.totalAmount].some(v => String(v ?? '').toLowerCase().includes(q))
    })
  }

  get pages() { return Math.max(1, Math.ceil(this.filtered.length / this.pageSize)) }
  get rows() {
    if (this.page > this.pages) this.page = this.pages
    return this.filtered.slice((this.page - 1) * this.pageSize, this.page * this.pageSize)
  }
  get from() { return this.filtered.length ? (this.page - 1) * this.pageSize + 1 : 0 }
  get to() { return Math.min(this.page * this.pageSize, this.filtered.length) }

  get activeCount() { return this.bills.filter(b => !this.isCancelled(b)).length }
  get cancelledCount() { return this.bills.filter(b => this.isCancelled(b)).length }
  get activeTotal() { return this.bills.filter(b => !this.isCancelled(b)).reduce((s, b) => s + (Number(b.totalAmount) || 0), 0) }

  onFilter() { this.page = 1 }
  clearFilters() { this.search = ''; this.statusFilter = 'All'; this.fromDate = ''; this.toDate = ''; this.page = 1 }
  toggle(b: BillRow) { this.expanded = this.expanded === b.billNo ? '' : b.billNo }
  itemCount(b: BillRow) { return (b.itemDet || []).reduce((s, l) => s + (Number(l.quantity) || 0), 0) }

  // ---------- change payment mode ----------
  openPayment(b: BillRow) {
    if (this.isCancelled(b)) return
    this.editing = b
    this.newMode = b.paymentMode || ''
    this.newCash = b.paymentMode === 'cash' ? b.cash : ''
  }
  closePayment() { this.editing = null; this.saving = false }

  get balance() {
    return this.editing ? Number(((Number(this.newCash) || 0) - Number(this.editing.totalAmount)).toFixed(2)) : 0
  }

  async savePayment() {
    const b = this.editing
    if (!b || this.saving) return
    if (!this.newMode) { this.toastr.showWarning('Select a payment mode', this.Formname); return }
    if (this.newMode === 'cash') {
      if (!Number(this.newCash)) { this.toastr.showWarning('Enter the cash received', this.Formname); return }
      if (Number(this.newCash) < Number(b.totalAmount)) { this.toastr.showWarning('Cash received is less than the total', this.Formname); return }
    }
    this.saving = true
    const res: any = await this.service.UpdatePayment({
      BillNo: b.billNo, PayementMode: this.newMode, Cash: Number(this.newCash) || 0, UpdatedBy: this.user(),
    }).catch(err => this.toastr.showError(err.message, this.Formname))
    this.saving = false
    if (res?.Boolval) {
      b.paymentMode = this.newMode
      b.cash = this.newMode === 'cash' ? Number(this.newCash) : 0
      b.balance = this.newMode === 'cash' ? this.balance : 0
      this.toastr.showSuccess('Payment mode updated', this.Formname)
      this.closePayment()
    } else if (res) {
      this.toastr.showError(res.returnerror, this.Formname)
    }
  }

  // ---------- cancel bill ----------
  async cancel(b: BillRow) {
    if (this.isCancelled(b)) return
    const r = await Swal.fire({
      title: `Cancel ${b.billNo}?`,
      text: 'The bill will be removed from sales totals. This cannot be undone.',
      icon: 'warning',
      input: 'text',
      inputPlaceholder: 'Reason (optional)',
      showCancelButton: true,
      confirmButtonText: 'Cancel bill',
      cancelButtonText: 'Keep bill',
    })
    if (!r.isConfirmed) return
    const res: any = await this.service.CancelBill({ BillNo: b.billNo, CancelledBy: this.user(), Reason: r.value || '' })
      .catch(err => this.toastr.showError(err.message, this.Formname))
    if (res?.Boolval) {
      b.status = 'Cancelled'
      b.cancelReason = r.value || ''
      this.toastr.showSuccess('Bill cancelled', this.Formname)
    } else if (res) {
      this.toastr.showError(res.returnerror, this.Formname)
    }
  }
}
