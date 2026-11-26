import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AddproductModel } from 'src/app/Models/AddProductsModel';
import { AddProductsService } from 'src/app/service/add-products.service';
import { ToastNotficationService } from 'src/app/service/toast-notfication.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-add-products',
  templateUrl: './add-products.component.html',
  styleUrls: ['./add-products.component.scss']
})
export class AddProductsComponent implements OnInit {
  Formname = 'Item Master'
  isUpdate: boolean = false;
  submitted = false;
  saving = false;
  model: AddproductModel

  uoms = ['Nos', 'Kg', 'Gram', 'Litre', 'ML', 'Cup', 'Plate', 'Pack', 'Box', 'Dozen'];
  categories = ['Beverages', 'Food', 'Snacks', 'Dairy', 'Grocery', 'Stationery', 'Other'];

  constructor(
    private service: AddProductsService,
    private toastr: ToastNotficationService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.model = this.newModel()
    const id = this.route.snapshot.paramMap.get('id')
    if (id && id !== '0') this.load(id)
  }

  async load(itemName: string) {
    const res: any = await this.service.GetById(itemName).catch(err => this.toastr.showError(err.message, this.Formname))
    const row = res?.Boolval ? res.data?.[0] : null
    if (!row) return
    this.isUpdate = true
    this.model = Object.assign(this.newModel(), row)
    this.model.Date = row.Date ? String(row.Date).substring(0, 10) : this.model.Date
  }

  newModel() {
    const m = new AddproductModel()
    m.ItemCode = ''; m.ItemName = ''; m.Category = ''; m.HSNCode = '';
    m.UOM = ''; m.Quantity = ''; m.MinStock = ''; m.Rate = '';
    m.Discount = ''; m.Tax = ''; m.Description = '';
    m.Status = 'Active';
    m.Date = new Date().toISOString().substring(0, 10)
    return m
  }

  // live price preview
  get rate() { return Number(this.model?.Rate) || 0 }
  get discount() { return Number(this.model?.Discount) || 0 }
  get tax() { return Number(this.model?.Tax) || 0 }
  get taxAmount() { return (this.rate - this.rate * this.discount / 100) * this.tax / 100 }
  get netPrice() { return this.rate - this.rate * this.discount / 100 + this.taxAmount }

  private blank(v: any) { return v === '' || v === null || v === undefined }

  formvalidation() {
    this.submitted = true
    if (this.blank(this.model.ItemName)) {
      this.toastr.showWarning('Item Name cannot be blank', this.Formname)
      return false
    }
    if (this.blank(this.model.UOM)) {
      this.toastr.showWarning('UOM cannot be blank', this.Formname)
      return false
    }
    if (this.blank(this.model.Quantity)) {
      this.toastr.showWarning('Quantity cannot be blank', this.Formname)
      return false
    }
    if (this.blank(this.model.Rate)) {
      this.toastr.showWarning('Rate cannot be blank', this.Formname)
      return false
    }
    if (this.blank(this.model.Date)) {
      this.toastr.showWarning('Date cannot be blank', this.Formname)
      return false
    }
    return true
  }

  preparemodel() {
    const mod = new AddproductModel();
    mod.ItemCode = this.model.ItemCode;
    mod.ItemName = this.model.ItemName;
    mod.Category = this.model.Category;
    mod.HSNCode = this.model.HSNCode;
    mod.UOM = this.model.UOM;
    mod.Quantity = this.model.Quantity;
    mod.MinStock = this.model.MinStock;
    mod.Rate = this.model.Rate;
    mod.Discount = this.model.Discount;
    mod.Tax = this.model.Tax;
    mod.Description = this.model.Description;
    mod.Status = this.model.Status;
    mod.Date = this.model.Date;
    mod.Void = 'N'
    return mod
  }

  onsubmit() {
    if (this.formvalidation() == true) {
      const editedMod = this.preparemodel();
      if (this.isUpdate == true) {
        editedMod.updatedBy = 'vignesh';
        editedMod.OpsType = 'U';
      } else {
        editedMod.CreatedBy = 'vignesh';
        editedMod.OpsType = 'S';
      }
      this.CRUD(editedMod);
    }
  }

  clear() {
    this.submitted = false
    this.model = this.newModel()
  }

  async CRUD(_model: AddproductModel) {
    this.saving = true
    let response: any = await this.service.CRUD(_model).catch((err) => {
      this.toastr.showError(err.message, this.Formname);
    });
    this.saving = false
    if (response != undefined) {
      if (response.Boolval == true) {
        Swal.fire({
          title: 'Saved successfully',
          timer: 2000,
          icon: 'success',
          showCancelButton: false,
          showConfirmButton: false,
        })
        if (this.isUpdate) this.router.navigate(['/AddItemList'])
        this.clear()
      } else {
        this.toastr.showError(response.returnerror, this.Formname);
      }
    }
  }
}
