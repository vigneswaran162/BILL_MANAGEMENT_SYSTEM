import { Component,OnInit } from '@angular/core';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AddproductModel } from 'src/app/Models/AddProductsModel';
import { AddProductsService } from 'src/app/service/add-products.service';
import { ToastNotficationService } from 'src/app/service/toast-notfication.service';
import Swal from 'sweetalert2';
import { AddUOMComponent } from '../add-uom/add-uom.component';


@Component({
  selector: 'app-add-products',
  templateUrl: './add-products.component.html',
  styleUrls: ['./add-products.component.scss']
})
export class AddProductsComponent implements OnInit {
  Formname='Add Products'
  isUpdate: boolean = false;
  model:AddproductModel
   constructor(
    private service:AddProductsService,
    private toastr:ToastNotficationService,
    public dialog:MatDialog
   
   ){}
  
   ngOnInit(): void {

    this.model = new AddproductModel()
     
   }

   formvalidation(){
    if(this.model.ItemName == "" || this.model.ItemName == null || this.model.ItemName == undefined){
      this.toastr.showWarning('Item Name cannot be blank',this.Formname)
      return false
    }
    if(this.model.UOM == "" || this.model.UOM == null || this.model.UOM == undefined){
      this.toastr.showWarning('UOM Name cannot be blank',this.Formname)
      return false
    }
    if(this.model.Quantity == "" || this.model.Quantity == null || this.model.Quantity == undefined){
      this.toastr.showWarning('Quantity Name cannot be blank',this.Formname)
      return false
    }
    if(this.model.Rate == "" || this.model.Rate == null || this.model.Rate == undefined){
      this.toastr.showWarning('Rate cannot be blank',this.Formname)
      return false
    }
    if( this.model.Date == null || this.model.Rate == undefined){
      this.toastr.showWarning('Date cannot be blank',this.Formname)
      return false
    }
    return true
   }

   preparemodel(){
    const mod = new AddproductModel();
      mod.ItemName = this.model.ItemName;
      mod.UOM = this.model.UOM;
      mod.Quantity = this.model.Quantity;
      mod.Rate = this.model.Rate;
      mod.Tax = this.model.Tax;
      mod.Date = this.model.Date;
      mod.Void = 'N'
      return mod
   }

   onsubmit(){
    if(this.formvalidation()== true){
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
   

     
async CRUD(_model:AddproductModel) {
    let response:any = await this.service.CRUD(_model).catch((err) => {
      this.toastr.showError(err.message, this.Formname);
    });
   if(response != undefined){
    if (response.Boolval == true) {     
      Swal.fire({
        title: 'Sucessfully Created...',
        timer: 2000,
        icon: 'success',
        showCancelButton: false,
        showConfirmButton: false,
        customClass: {
          icon: 'custom-icon-class' 
        }
      })
      this.model = new AddproductModel()
    } else {
      this.toastr.showError(response.returnerror, this.Formname);
    }
  }
   }


   openDialog() {
    const dialogRef = this.dialog.open(AddUOMComponent, { 
      disableClose: true,
      height: '300px',
    });
    dialogRef.afterClosed().subscribe({
      next: (val) => {
        this.model.UOM = ''
      }
    })
   
  }
}

