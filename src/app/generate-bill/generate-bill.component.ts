import { Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { GenerateBillModel } from '../Models/Generatebilmodel';
import { ToastNotficationService } from '../service/toast-notfication.service';
import { GeneratebillService } from '../service/generatebill.service';
import * as pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
(<any>pdfMake).vfs = (pdfFonts as any).pdfMake?.vfs ?? (pdfFonts as any).default ?? pdfFonts;


@Component({
  templateUrl: './generate-bill.component.html',
  styleUrls: ['./generate-bill.component.scss']
})
export class GenerateBillComponent implements OnInit, OnDestroy {
  model: GenerateBillModel
  ProductDet: any[] = [];
  saving = false;
  loadingProducts = true;

  // POS state
  search = '';
  category = 'All';
  view: 'menu' | 'bill' = 'menu';   // which pane is visible on small screens
  private timer: any;

  // receipt preview (shown in the page, so the browser never blocks it)
  receiptUrl: SafeResourceUrl | null = null
  receiptName = ''
  private rawUrl = ''
  private pdfDoc: any
  @ViewChild('rcpt') rcpt: ElementRef<HTMLIFrameElement>

  constructor(
    private toastr: ToastNotficationService,
    private service: GeneratebillService,
    private sanitizer: DomSanitizer,
    private zone: NgZone,
  ) { }

  ngOnInit(): void {
    this.loadForm()
    this.GetProducts()
    this.timer = setInterval(() => this.updateTime(), 1000)
  }

  ngOnDestroy(): void {
    clearInterval(this.timer)
    this.closeReceipt()
  }

  closeReceipt() {
    if (this.rawUrl) URL.revokeObjectURL(this.rawUrl)
    this.rawUrl = ''
    this.receiptUrl = null
  }

  printReceipt() {
    const w = this.rcpt?.nativeElement?.contentWindow
    if (w) { w.focus(); w.print() } else { this.downloadReceipt() }
  }

  downloadReceipt() {
    this.pdfDoc?.download(this.receiptName || 'bill.pdf')
  }

  loadForm() {
    this.model = new GenerateBillModel()
    this.model.ItemDet = []
    this.model.PayementMode = ''
    this.model.TotalAmount = 0
    this.model.Cash = null as any
    this.model.Balance = 0
    this.view = 'menu'
    this.GetBillNo()
    this.updateTime()
  }

  updateTime() {
    const now = new Date()
    this.model.Date = now.toDateString()
    this.model.Time = now.toLocaleTimeString()
  }

  // ---------- products ----------
  get categories(): string[] {
    const set = new Set<string>()
    this.ProductDet.forEach(p => set.add(p.Category || 'Other'))
    return ['All', ...Array.from(set).sort()]
  }

  get filteredProducts() {
    const q = this.search.trim().toLowerCase()
    return this.ProductDet.filter(p =>
      (this.category === 'All' || (p.Category || 'Other') === this.category) &&
      (!q || String(p.ItemName).toLowerCase().includes(q) || String(p.ItemCode || '').toLowerCase().includes(q)))
  }

  // category -> colour tone + icon for the item tiles
  tone(cat: any): string {
    const c = String(cat || '').toLowerCase()
    if (c === 'beverages') return 'bev'
    if (c === 'snacks') return 'snk'
    if (c === 'food') return 'food'
    if (c === 'dairy') return 'dairy'
    return 'other'
  }

  icon(cat: any): string {
    const c = String(cat || '').toLowerCase()
    return ({
      beverages: 'fa-mug-hot', snacks: 'fa-cookie-bite', food: 'fa-burger', dairy: 'fa-glass-water',
      grocery: 'fa-basket-shopping', stationery: 'fa-pen-ruler',
    } as any)[c] || 'fa-utensils'
  }

  async GetProducts() {
    this.loadingProducts = true
    let response: any = await this.service.GetProducts().catch(err => {
      this.toastr.showError(err.message, '')
    })
    this.loadingProducts = false
    if (response != undefined) {
      if (response.Boolval == true) {
        // only active, non-voided items can be sold
        this.ProductDet = (response.data || []).filter((p: any) => p.Void !== 'Y' && p.Status !== 'Inactive')
      } else {
        this.toastr.showError(response.returnerror, '')
      }
    }
  }

  async GetBillNo() {
    let response: any = await this.service.GetBillNo('GenerateBill').catch(err => {
      this.toastr.showError(err.message, '')
    })
    if (response != undefined) {
      if (response.Boolval == true) {
        this.model.BillNo = response.data.billno
      } else {
        this.toastr.showError(response.returnerror, '')
      }
    }
  }

  // ---------- cart ----------
  qtyInCart(p: any) {
    return this.model.ItemDet.find(i => i.ItemName === p.ItemName)?.Quantity || 0
  }

  addProduct(p: any) {
    const line = this.model.ItemDet.find(i => i.ItemName === p.ItemName)
    if (line) {
      line.Quantity = Number(line.Quantity) + 1
    } else {
      this.model.ItemDet.push({
        BillNo: '', ItemName: p.ItemName, UOM: p.UOM, Quantity: 1, Rate: Number(p.Rate), Amount: 0,
      } as any)
    }
    this.recalc()
  }

  inc(i: number) { this.model.ItemDet[i].Quantity = Number(this.model.ItemDet[i].Quantity) + 1; this.recalc() }

  dec(i: number) {
    const q = Number(this.model.ItemDet[i].Quantity) - 1
    if (q <= 0) { this.DeleteRow(i); return }
    this.model.ItemDet[i].Quantity = q
    this.recalc()
  }

  setQty(i: number, v: any) {
    const q = Math.max(0, Math.floor(Number(v) || 0))
    if (q === 0) { this.DeleteRow(i); return }
    this.model.ItemDet[i].Quantity = q
    this.recalc()
  }

  DeleteRow(index: number) {
    this.model.ItemDet.splice(index, 1)
    this.recalc()
  }

  recalc() {
    let total = 0
    for (const l of this.model.ItemDet) {
      l.Amount = Number((Number(l.Rate) * Number(l.Quantity)).toFixed(2))
      total += l.Amount
    }
    this.model.TotalAmount = Number(total.toFixed(2))
    this.CashMode()
  }

  get cartCount() {
    return this.model.ItemDet.reduce((s, l) => s + Number(l.Quantity), 0)
  }

  CashMode() {
    const cash = Number(this.model.Cash) || 0
    this.model.Balance = Number((cash - this.model.TotalAmount).toFixed(2))
  }

  setPayment(mode: string) {
    this.model.PayementMode = mode
    if (mode !== 'cash') { this.model.Cash = null as any; this.model.Balance = 0 }
  }

  // ---------- save ----------
  formvalidation() {
    if (!this.model.ItemDet.length) {
      this.toastr.showWarning('Add at least one item', '')
      return false
    }
    if (!this.model.PayementMode) {
      this.toastr.showWarning('Please select a payment mode', '')
      return false
    }
    if (this.model.PayementMode == 'cash') {
      if (!Number(this.model.Cash)) {
        this.toastr.showWarning('Enter the cash received', '')
        return false
      }
      if (Number(this.model.Cash) < this.model.TotalAmount) {
        this.toastr.showWarning('Cash received is less than the total', '')
        return false
      }
    }
    return true
  }

  preparemodel() {
    const mod = new GenerateBillModel();
    mod.BillNo = this.model.BillNo;
    mod.Time = this.model.Time;
    mod.PayementMode = this.model.PayementMode;
    mod.Cash = this.model.Cash;
    mod.Balance = this.model.Balance;
    mod.TotalAmount = this.model.TotalAmount;
    mod.ItemDet = this.model.ItemDet.map(l => ({
      BillNo: this.model.BillNo, ItemName: l.ItemName, UOM: l.UOM,
      Quantity: l.Quantity, Rate: l.Rate, Amount: l.Amount,
    }))
    return mod
  }

  onSubmit() {
    if (this.saving || this.formvalidation() != true) return
    const editedMod = this.preparemodel();
    editedMod.CreatedBy = 'vignesh';
    editedMod.OpsType = 'S';
    const receipt = JSON.parse(JSON.stringify(this.model));
    this.CRUD(editedMod, receipt);
  }

  async CRUD(_model: GenerateBillModel, receipt?: any) {
    this.saving = true
    let response: any = await this.service.CRUD(_model).catch((err) => {
      this.toastr.showError(err.message, '');
    });
    this.saving = false
    if (response != undefined && response.Boolval == true) {
      this.toastr.showSuccess('Bill saved', '')
      if (receipt) this.generatePDF(receipt)
      this.loadForm()
    } else {
      if (response != undefined) this.toastr.showError(response.returnerror, '');
    }
  }

  onClear() {
    this.loadForm()
  }

  // Invoice-style PDF (A5): cream page, cup logo, item table, totals box and footer
  generatePDF(bill: any) {
    const INK = '#7a2a25', MULBERRY = '#93332d', CREAM = '#fff4dc', BOX = '#f3d49a', MUTED = '#806a5c';
    const money = (n: any) => Number(n || 0).toFixed(2);
    const items = (bill.ItemDet || []).filter((i: any) => i.ItemName);
    const mode = String(bill.PayementMode || '').toUpperCase();
    const when = bill.Date ? new Date(bill.Date) : new Date();
    const dateText = when.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    // small drawing helpers
    const zigzag = (width: number) => {
      const pts: any[] = [];
      for (let x = 0; x <= width; x += 8) pts.push({ x, y: (x / 8) % 2 === 0 ? 2 : 9 });
      return { canvas: [{ type: 'polyline', lineWidth: 1.4, lineColor: MULBERRY, points: pts }], margin: [0, 6, 0, 6] };
    };
    const cup = {
      width: 64,
      canvas: [
        { type: 'polyline', lineWidth: 2, lineColor: MULBERRY, points: [{ x: 22, y: 2 }, { x: 18, y: 9 }, { x: 22, y: 16 }] },
        { type: 'polyline', lineWidth: 2, lineColor: MULBERRY, points: [{ x: 32, y: 2 }, { x: 28, y: 9 }, { x: 32, y: 16 }] },
        { type: 'polyline', lineWidth: 2.4, lineColor: MULBERRY, closePath: true, points: [{ x: 10, y: 24 }, { x: 46, y: 24 }, { x: 43, y: 50 }, { x: 13, y: 50 }] },
        { type: 'rect', x: 46, y: 28, w: 10, h: 14, r: 5, lineWidth: 2.2, lineColor: MULBERRY },
        { type: 'line', x1: 4, y1: 55, x2: 54, y2: 55, lineWidth: 2.4, lineColor: MULBERRY },
      ],
    };

    const itemRows = items.map((i: any) => [
      { text: i.ItemName, color: INK },
      { text: String(i.Quantity), alignment: 'center', color: INK },
      { text: 'Rs. ' + money(i.Rate), alignment: 'right', color: INK },
      { text: 'Rs. ' + money(i.Amount), alignment: 'right', color: INK },
    ]);

    const totalsRows: any[] = [
      [{ text: 'Sub total', alignment: 'right', color: INK }, { text: money(bill.TotalAmount), alignment: 'right', color: INK }],
    ];
    if (bill.PayementMode === 'cash') {
      totalsRows.push([{ text: 'Cash', alignment: 'right', color: INK }, { text: money(bill.Cash), alignment: 'right', color: INK }]);
      totalsRows.push([{ text: 'Balance', alignment: 'right', color: INK }, { text: money(bill.Balance), alignment: 'right', color: INK }]);
    }
    totalsRows.push([
      { text: 'Amount Due', alignment: 'right', bold: true, color: INK, fontSize: 11 },
      { text: money(bill.TotalAmount), alignment: 'right', bold: true, color: INK, fontSize: 11 },
    ]);

    const docDefinition: any = {
      pageSize: 'A5',
      pageMargins: [34, 34, 34, 90],
      background: (_page: number, size: any) => ({
        canvas: [
          { type: 'rect', x: 0, y: 0, w: size.width, h: size.height, color: CREAM },
          { type: 'rect', x: 0, y: 0, w: size.width, h: 6, color: '#eba43a' },
        ],
      }),
      defaultStyle: { fontSize: 9, color: INK },
      content: [
        {
          columns: [
            cup,
            { width: '*', margin: [6, 6, 0, 0], text: 'HAPPY\nCUP', fontSize: 26, bold: true, color: MULBERRY, characterSpacing: 2, lineHeight: 1 },
          ],
        },
        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 120, y2: 0, lineWidth: 2.2, lineColor: MULBERRY }], margin: [0, 8, 0, 10] },

        {
          alignment: 'right',
          stack: [
            { text: `Bill No: ${bill.BillNo || ''}`, bold: true, fontSize: 13 },
            { text: `${dateText}  ${bill.Time || ''}`, color: MUTED, margin: [0, 2, 0, 0] },
            ...(mode ? [{ text: `Paid by ${mode}`, color: MUTED }] : []),
          ],
        },

        zigzag(150),

        {
          table: {
            headerRows: 1,
            widths: ['*', 34, 56, 60],
            body: [
              [
                { text: 'DESCRIPTION', bold: true, fontSize: 8, color: INK },
                { text: 'QTY', bold: true, fontSize: 8, alignment: 'center', color: INK },
                { text: 'PRICE', bold: true, fontSize: 8, alignment: 'right', color: INK },
                { text: 'TOTAL', bold: true, fontSize: 8, alignment: 'right', color: INK },
              ],
              ...itemRows,
            ],
          },
          layout: {
            fillColor: (row: number) => (row === 0 ? '#ffffff' : null),
            hLineWidth: () => 0,
            vLineWidth: () => 0,
            paddingTop: () => 6,
            paddingBottom: () => 6,
            paddingLeft: () => 8,
            paddingRight: () => 8,
          },
          margin: [0, 4, 0, 14],
        },

        {
          columns: [
            { width: '*', text: '' },
            {
              width: 190,
              table: { widths: ['*', 70], body: totalsRows },
              layout: {
                fillColor: () => BOX,
                hLineWidth: () => 0,
                vLineWidth: () => 0,
                paddingTop: () => 4,
                paddingBottom: () => 4,
                paddingLeft: () => 10,
                paddingRight: () => 12,
              },
            },
          ],
        },
      ],
      footer: () => ({
        margin: [34, 0, 34, 24],
        stack: [
          zigzag(150),
          {
            columns: [
              { text: 'HAPPY CUP', bold: true, fontSize: 12, color: MULBERRY, characterSpacing: 1, margin: [0, 4, 0, 0] },
              { text: 'THANK YOU!\nPLEASE VISIT AGAIN', bold: true, fontSize: 10, color: MULBERRY, alignment: 'right', lineHeight: 1.15 },
            ],
          },
        ],
      }),
    };

    this.pdfDoc = pdfMake.createPdf(docDefinition);
    this.receiptName = `bill-${bill.BillNo || 'receipt'}.pdf`
    this.pdfDoc.getBlob((blob: Blob) => {
      this.zone.run(() => {
        this.closeReceipt()
        this.rawUrl = URL.createObjectURL(blob)
        this.receiptUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.rawUrl)
      })
    })
  }

}
