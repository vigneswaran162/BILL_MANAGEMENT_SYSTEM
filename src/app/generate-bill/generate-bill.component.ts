import { Component, OnInit } from '@angular/core';
import { GenerateBillModel } from '../Models/Generatebilmodel';
import { ToastNotficationService } from '../service/toast-notfication.service';
import { GeneratebillService } from '../service/generatebill.service';
import * as pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
(<any>pdfMake).vfs = pdfFonts.pdfMake.vfs;
import { TDocumentDefinitions } from 'pdfmake/interfaces'
import { Router } from '@angular/router';


@Component({
  templateUrl: './generate-bill.component.html',
  styleUrls: ['./generate-bill.component.scss']
})
export class GenerateBillComponent implements OnInit {
  model: GenerateBillModel
  ProductDet: any;
  currentDate: string;
  currentTime: string;
  Report: any;

  constructor(
    private toastr: ToastNotficationService,
    private service: GeneratebillService,
    private router:Router
  ) {

  }

  ngOnInit(): void {
    this.loadForm()
  }


  loadForm() {
    this.model = new GenerateBillModel()
    this.model.ItemDet = []
    this.GetBillNo()
    this.AddRow()
    this.GetProducts()
    this.updateTime();
    setInterval(() => this.updateTime(), 1000);
    this.TotalAmount();
  }
  updateTime() {
    const currentDateTime = new Date();
    this.currentDate = currentDateTime.toDateString();
    this.model.Date = this.currentDate
    this.currentTime = currentDateTime.toLocaleTimeString();
    this.model.Time = this.currentTime
  }

  formvalidation() {

    if (this.model.PayementMode == "" || this.model.PayementMode == null || this.model.PayementMode == undefined) {
      this.toastr.showWarning('please select any one Payment Mode', '')
      return false
    } else if (this.model.PayementMode == 'cash') {
      if (this.model.Cash == null || this.model.Cash == undefined) {
        this.toastr.showWarning('Cash Cannot Be Blank', '')
        return false
      }
    }

    for (let i = 0; i < this.model.ItemDet.length; i++) {
      if (this.model.ItemDet[i].ItemName == "" || this.model.ItemDet[i].ItemName == null) {
        this.toastr.showWarning('Item Name Cannot Be Blank', '')
        return false
      }
      if (this.model.ItemDet[i].Quantity == 0 || this.model.ItemDet[i].Quantity == null) {
        this.toastr.showWarning('Quantity Cannot Be Allow Zero', '')
        return false
      }

      return true
    }


    return true
  }

  preparemodel() {
    const mod = new GenerateBillModel();
    mod.BillNo = this.model.BillNo;
    // mod.Date = new Date();
    mod.Time = this.model.Time;
    mod.PayementMode = this.model.PayementMode;
    mod.Cash = this.model.Cash;
    mod.Balance = this.model.Balance;
    mod.TotalAmount = this.model.TotalAmount;

    mod.ItemDet = []

    for (let i = 0; i < this.model.ItemDet.length; i++) {
      let obj = {
        BillNo: this.model.BillNo,
        ItemName: this.model.ItemDet[i].ItemName,
        UOM: this.model.ItemDet[i].UOM,
        Quantity: this.model.ItemDet[i].Quantity,
        Rate: this.model.ItemDet[i].Rate,
        Amount: this.model.ItemDet[i].Amount,

      }
      mod.ItemDet.push(obj)
    }
    return mod
  }
  onSubmit() {
    if (this.formvalidation() == true) {
      const editedMod = this.preparemodel();
      editedMod.CreatedBy = 'vignesh';
      editedMod.OpsType = 'S';
      this.CRUD(editedMod);
      // this.generatePDF()
    }
  }



  async CRUD(_model: GenerateBillModel) {
    let response: any = await this.service.CRUD(_model).catch((err) => {
      this.toastr.showError(err.message, '');
    });
    if (response != undefined) {
      if (response.Boolval == true) {
        this.toastr.showSuccess('Sucesss', '')
        // await this.GetReport()
        this.loadForm()
     
      } else {
        this.toastr.showError(response.returnerror, '');
      }
    }
  }



  onClear() {
    this.loadForm()

  }

  AddRowValidation() {
    for (let i = 0; i < this.model.ItemDet.length; i++) {
      if (this.model.ItemDet[i].ItemName == "" || this.model.ItemDet[i].ItemName == null) {
        this.toastr.showWarning('Item Name Cannot Be Blank', '')
        return false
      }
      if (this.model.ItemDet[i].Quantity == 0 || this.model.ItemDet[i].Quantity == null) {
        this.toastr.showWarning('Quantity Cannot Be Allow Zero', '')
        return false
      }
    }
    return true
  }
  AddRow() {
    if (this.AddRowValidation() == true) {
      let obj = {
        BillNo: '',
        ItemName: '',
        Discount: '',
        UOM: '',
        Quantity: 0,
        Rate: 0,
        Amount: 0
      }
      this.model.ItemDet.push(obj)
    }
  }

  DeleteRow(index: any) {
    this.model.ItemDet.splice(index, 1);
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
  async GetProducts() {
    let response: any = await this.service.GetProducts().catch(err => {
      this.toastr.showError(err.message, '')
    })
    if (response != undefined) {
      if (response.Boolval == true) {
        this.ProductDet = response.data
      } else {
        this.toastr.showError(response.returnerror, '')
      }
    }
  }

  async GetReport() {
    let response: any = await this.service.GetBillReport(this.model.BillNo).catch(err => {
      this.toastr.showError(err.message, '')
    })
    if (response != undefined) {
      if (response.Boolval == true) {
        this.Report = response.data
      } else {
        this.toastr.showError(response.returnerror, '')
      }
    }
  }
  onSelectItemName(event: any, i: any) {
    let item = event.value;
    let filtered = this.ProductDet.find((i: { ItemName: any; }) => i.ItemName == item)
    this.model.ItemDet[i].ItemName = filtered.ItemName;
    this.model.ItemDet[i].UOM = filtered.UOM;
    this.model.ItemDet[i].Rate = filtered.Rate;

  }

  async TotalAmount() {
    for (let item of this.model.ItemDet) {
      const TotalAmount = item.Quantity * item.Rate
      this.model.TotalAmount = TotalAmount
    }
  }

  async CashMode() {
    const Balance = this.model.Cash - this.model.TotalAmount;
    this.model.Balance = Balance;
  }

  setTotAmount(i: any) {
    let totamt = 0;
    this.model.ItemDet[i].Amount = Number((this.model.ItemDet[i].Rate * this.model.ItemDet[i].Quantity).toFixed(3));
    for (let i = 0; i < this.model.ItemDet.length; i++) {
      totamt = Number((totamt + this.model.ItemDet[i].Amount).toFixed(3));
    }
    this.model.TotalAmount = Number((totamt).toFixed(3));

  }



  onblurItemName(event: any, i: any) {
    let item = event.target.value;
    let arr = this.ProductDet.find((i: { ItemName: any; }) => i.ItemName.toLowerCase() == item.toLowerCase())
    if (arr == null) {
      this.model.ItemDet[i].ItemName = ""
    } else {
      this.model.ItemDet[i].ItemName = arr.ItemName;
      this.model.ItemDet[i].UOM = arr.UOM;
      this.model.ItemDet[i].Rate = arr.Rate;
    }
  }

  onblur_Qty(event: any, i: any) {
    if (!event.target.validity.valid) {
      this.model.ItemDet[i].Quantity = 0;
      this.model.ItemDet[i].Amount = 0;
      this.model.TotalAmount = 0;
    }
  }



  generatePDF() {
    const pageSize = {
      width: 250,
      height: 270,
    };
    const columnData = this.model.ItemDet.map(item => [
      { text: item.ItemName, width: '40%', fontSize: 10 },
      { text: item.Rate, width: '20%', fontSize: 10 },
      { text: item.Quantity, width: '20%', fontSize: 10 },
      { text: item.Amount, width: '20%', fontSize: 10 },
    ]);

    const docDefinition: TDocumentDefinitions = {
      pageMargins: [15, 15, 15, 15],
      pageOrientation: 'portrait',
      pageSize: pageSize,
      content: [

        {
          columns: [
            { text: `Bill No: ${this.model.BillNo}`, width: '50%', fontSize: 10 },
            { text: `Date: ${new Date().toLocaleDateString()}`, width: '50%', alignment: 'right', fontSize: 10 },

          ], margin: [0, 5, 0, 5],

        },
        {
          canvas: [{ type: 'line', x1: 0, y1: 3, x2: 220, y2: 3, lineWidth: 0.3, lineColor: '#636e72' }],
        },
        {
          columns: [
            { text: 'Item Name', width: '40%', fontSize: 10, bold: true },
            { text: 'Rate', width: '20%', fontSize: 10, bold: true },
            { text: 'Qty', width: '20%', fontSize: 10, bold: true },
            { text: 'Amount', width: '20%', fontSize: 10, bold: true },
          ], margin: [0, 5, 0, 5],
        },
        {
          canvas: [{ type: 'line', x1: 0, y1: 3, x2: 220, y2: 3, lineWidth: 0.3, lineColor: '#636e72' }],
        },
        {
          canvas: [{ type: 'line', x1: 0, y1: 3, x2: 220, y2: 3, lineWidth: 0.3, lineColor: '#636e72' }],
        },
        {
          columns: [
            { text: '', width: '50%', fontSize: 10 },

            { text: 'Total Amount:', width: '30%', fontSize: 10,bold: true },
            { text: '40', width: '20%', fontSize: 10 ,bold: true},
          ], margin: [0, 5, 0, 5],
        },
        {
          columns: columnData,
          margin: [0, 5, 0, 5],
        },
        {
          canvas: [{ type: 'line', x1: 0, y1: 3, x2: 220, y2: 3, lineWidth: 0.3, lineColor: '#636e72' }],
        },
      ],
    };

    pdfMake.createPdf(docDefinition).open()
  }


  onEnterKeyPressed(){
    this.AddRow()
  }

  logout(){
    this.router.navigate([''])
    localStorage.removeItem('token')
  }
}
