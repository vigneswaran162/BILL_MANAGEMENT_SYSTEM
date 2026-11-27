import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import * as pdfMake from 'pdfmake/build/pdfmake';
import { ReportService } from 'src/app/service/report.service';
import { ToastNotficationService } from 'src/app/service/toast-notfication.service';

type ReportType = 'date' | 'item';

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss']
})
export class ReportComponent implements OnInit {
  Formname = 'REPORT'

  reportType: ReportType = 'date'
  fromDate = ''
  toDate = ''
  today = ''

  loading = false
  searched = false
  lines: any[] = []        // flat bill lines from the API
  rows: any[] = []         // what the table shows

  constructor(
    private tosatr: ToastNotficationService,
    private service: ReportService,
    private datePipe: DatePipe
  ) { }

  ngOnInit(): void {
    this.today = this.datePipe.transform(new Date(), 'yyyy-MM-dd') || ''
    this.fromDate = this.today
    this.toDate = this.today
    this.generate()
  }

  setQuick(kind: 'today' | 'week' | 'month') {
    const end = new Date()
    const start = new Date()
    if (kind === 'week') start.setDate(end.getDate() - 6)
    if (kind === 'month') start.setDate(1)
    this.fromDate = this.datePipe.transform(start, 'yyyy-MM-dd') || ''
    this.toDate = this.datePipe.transform(end, 'yyyy-MM-dd') || ''
    this.generate()
  }

  async generate() {
    if (!this.fromDate || !this.toDate) {
      this.tosatr.showWarning('Select both dates', this.Formname)
      return
    }
    if (this.fromDate > this.toDate) {
      this.tosatr.showWarning('From date cannot be after To date', this.Formname)
      return
    }
    this.loading = true
    const res: any = await this.service.DateWiseReport(this.fromDate, this.toDate).catch(err => {
      this.tosatr.showError(err.message, this.Formname)
    })
    this.loading = false
    this.searched = true
    this.lines = Array.isArray(res) ? res : []
    this.build()
  }

  build() {
    if (this.reportType === 'date') {
      this.rows = this.lines
    } else {
      const map = new Map<string, any>()
      for (const l of this.lines) {
        const r = map.get(l.ItemName) || { ItemName: l.ItemName, UOM: l.UOM, Quantity: 0, Amount: 0, Bills: new Set<string>() }
        r.Quantity += Number(l.Quantity) || 0
        r.Amount += Number(l.Amount) || 0
        r.Bills.add(l.BillNo)
        map.set(l.ItemName, r)
      }
      this.rows = [...map.values()]
        .map(r => ({ ...r, Bills: r.Bills.size }))
        .sort((a, b) => b.Amount - a.Amount)
    }
  }

  setType(t: ReportType) {
    this.reportType = t
    this.build()
  }

  // ---- summary ----
  get billCount() { return new Set(this.lines.map(l => l.BillNo)).size }
  get itemsSold() { return this.lines.reduce((s, l) => s + (Number(l.Quantity) || 0), 0) }
  get revenue() { return this.lines.reduce((s, l) => s + (Number(l.Amount) || 0), 0) }
  get topItem() {
    const t = new Map<string, number>()
    this.lines.forEach(l => t.set(l.ItemName, (t.get(l.ItemName) || 0) + (Number(l.Amount) || 0)))
    return [...t.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || '—'
  }

  payClass(m: string) {
    const v = String(m || '').toLowerCase()
    return v === 'cash' ? 'pay-cash' : v === 'upi' ? 'pay-upi' : 'pay-card'
  }

  // ---- export ----
  private tableData() {
    if (this.reportType === 'date') {
      return {
        head: ['Bill no', 'Date', 'Item', 'UOM', 'Qty', 'Rate', 'Amount', 'Payment'],
        body: this.rows.map(r => [
          r.BillNo, this.datePipe.transform(r.Date, 'dd-MM-yyyy') || '', r.ItemName, r.UOM || '',
          r.Quantity, Number(r.Rate).toFixed(2), Number(r.Amount).toFixed(2), String(r.PayementMode || '').toUpperCase(),
        ]),
      }
    }
    return {
      head: ['Item', 'UOM', 'Bills', 'Qty sold', 'Revenue'],
      body: this.rows.map(r => [r.ItemName, r.UOM || '', r.Bills, r.Quantity, Number(r.Amount).toFixed(2)]),
    }
  }

  exportCsv() {
    const t = this.tableData()
    const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const csv = [t.head, ...t.body].map(r => r.map(esc).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `sales-report_${this.fromDate}_to_${this.toDate}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  exportPdf() {
    const t = this.tableData()
    const doc: any = {
      pageOrientation: 'landscape',
      pageMargins: [30, 30, 30, 30],
      content: [
        { text: 'Happy Cup - Sales Report', fontSize: 16, bold: true, color: '#93332d' },
        { text: `${this.reportType === 'date' ? 'Date wise' : 'Item wise'}  |  ${this.fromDate} to ${this.toDate}`, fontSize: 10, margin: [0, 2, 0, 10] },
        {
          columns: [
            { text: `Bills: ${this.billCount}` },
            { text: `Items sold: ${this.itemsSold}` },
            { text: `Revenue: Rs. ${this.revenue.toFixed(2)}`, bold: true },
          ], fontSize: 10, margin: [0, 0, 0, 10],
        },
        {
          table: {
            headerRows: 1,
            widths: t.head.map((_, i) => (i === 0 || (this.reportType === 'date' && i === 2) ? '*' : 'auto')),
            body: [
              t.head.map(h => ({ text: h, bold: true, color: '#fff', fillColor: '#93332d' })),
              ...t.body.map(r => r.map(c => String(c))),
            ],
          },
          fontSize: 9,
          layout: 'lightHorizontalLines',
        },
      ],
    }
    pdfMake.createPdf(doc).open()
  }
}
