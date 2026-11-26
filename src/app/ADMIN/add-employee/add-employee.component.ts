import { Component ,OnInit} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EmployeeModel } from 'src/app/Models/EmployeeModel';
import { EmployeeDetailsService } from 'src/app/service/employee-details.service';
import { ToastNotficationService } from 'src/app/service/toast-notfication.service';
import Swal from 'sweetalert2';
import { DomSanitizer } from '@angular/platform-browser';
import { Pipe, PipeTransform } from '@angular/core';



@Component({
  selector: 'app-add-employee',
  templateUrl: './add-employee.component.html',
  styleUrls: ['./add-employee.component.scss']
})



export class AddEmployeeComponent implements OnInit {
  Formname = 'Add Employee'
  selectedImage: File | null = null;
  model:EmployeeModel
  isUpdate: boolean = false;
  showPwd = false;
  imageSrc:any;
 constructor(
  private Toast:ToastNotficationService,
  private service:EmployeeDetailsService,
  private route: ActivatedRoute,
  private router: Router,
  private sanitizer: DomSanitizer
 ){}

 async ngOnInit() {
    this.model = new EmployeeModel()
    
    const param = this.route.snapshot.paramMap.get('id');



    if (param != "0" && param != null && param != undefined) {
      this.getById(param);
    }
  }
  



  async  getById(param:any) {
    let response:any = await this.service.GetById(param).catch(err=>{
    //  this.toastr.error(err.message,this._formName)
    })
    if (response != undefined) {
     if (response.Boolval == true) {
    
         this.isUpdate = true;
         this.model = response.data;
         if (this.model.DOB) this.model.DOB = String(this.model.DOB).substring(0, 10);
         if (this.model.DOJ) this.model.DOJ = String(this.model.DOJ).substring(0, 10);

         if (
          this.model.Photo != '' &&
          this.model.Photo != undefined &&
          this.model.Photo != null
        ) {
          
        if (this.model.Photo) {
          this.imageSrc = this.model.Photo.replace(/^data:image\/(png|jpeg|jpg);base64,/,'');
          this.model.Photo = 'data:image/png;base64,' + this.imageSrc;
          console.log(this.imageSrc);
          console.log(this.model.Photo)
        }
        if(this.model.Document != null){
          this.model.Document = this.model.Document.replace(/^data:application\/pdf;base64,/, '');
          this.model.Document = 'data:application/pdf;base64,' + this.model.Document;
        } 
      }
      
     }
    }
  }


  formvalidation(){
    if(this.model.EName == ''|| this.model.EName == null || this.model.EName == undefined){
      this.Toast.showWarning('Name Cannot Be Blank',this.Formname)
      return false
    }

    if(this.model.EmailId == ''|| this.model.EmailId == null || this.model.EmailId == undefined){
      this.Toast.showWarning('Email ID Cannot Be Blank',this.Formname)
      return false
    }
    if( this.model.PhoneNo == null || this.model.PhoneNo == undefined){
      this.Toast.showWarning('Phone No Cannot Be Blank',this.Formname)
      return false
    }
    if(this.model.Password == ''|| this.model.Password == null || this.model.Password == undefined){
      this.Toast.showWarning('Password Cannot Be Blank',this.Formname)
      return false
    }
    if(this.model.DOB == ''|| this.model.DOB == null || this.model.DOB == undefined){
      this.Toast.showWarning('DOB Cannot Be Blank',this.Formname)
      return false
    }
    if(this.model.DOJ == ''|| this.model.DOJ == null || this.model.DOJ == undefined){
      this.Toast.showWarning('DOJ Cannot Be Blank',this.Formname)
      return false
    }
    if(this.model.Address == ''|| this.model.Address == null || this.model.Address == undefined){
      this.Toast.showWarning('Address Cannot Be Blank',this.Formname)
      return false
    }
    if(this.model.Role == ''|| this.model.Role == null || this.model.Role == undefined){
      this.Toast.showWarning('Role Cannot Be Blank',this.Formname)
      return false
    }
    if(this.model.Photo == ''|| this.model.Photo == null || this.model.Photo == undefined){
      this.Toast.showWarning('Photo Cannot Be Blank',this.Formname)
      return false
    }
    return true
  }

  
  preparemodel(){
    const mod = new EmployeeModel();
    mod.EmployeeNo = this.model.EmployeeNo;
    mod.EName = this.model.EName;
    mod.EmailId = this.model.EmailId;
    mod.PhoneNo = this.model.PhoneNo;
    mod.Password = this.model.Password;
    mod.DOB = this.model.DOB;
    mod.DOJ = this.model.DOJ;
    mod.Role = this.model.Role;
    mod.Address = this.model.Address;

    if (this.model.Photo != null && this.model.Photo != '') {
      mod.Photo = this.model.Photo.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');
      mod.Photo = this.base64ToArrayBuffer(mod.Photo)
      if ( mod.Photo.length == 0) {
        mod.Photo = null;
      }
    } else {
      mod.Photo = undefined;
    }

    if (this.model.Document != null && this.model.Document != '') {
      mod.Document = this.model.Document.replace(/^data:application\/pdf;base64,/, '');

      mod.Document = this.base64ToArrayBuffer( mod.Document);
      if ( mod.Document.length == 0) {
        mod.Document = null;
      }
    } else {
      mod.Document = undefined;
    }
    return mod
  }
  onSubmit(){
    // if(this.formvalidation()== true){
      const editmod = this.preparemodel()
      if (this.isUpdate == true) {
        editmod.UpdatedBy = 'vignesh';
        editmod.OpsType = 'U';
      } else {
        editmod.CreatedBy = 'vignesh';
        editmod.OpsType = 'S';
      }
      this.CRUD(editmod);
    // }
  }
  async CRUD(_model:EmployeeModel) {
    let response:any = await this.service.CRUD(_model).catch((err) => {
      this.Toast.showError(err.message, this.Formname);
    });
   if(response != undefined){
    if (response.Boolval == true) {     
       if(this.isUpdate == true){
        Swal.fire({
          title: 'Sucessfully Updated...',
          timer: 2000,
          icon: 'success',
          showCancelButton: false,
          showConfirmButton: false,
          customClass: {
            icon: 'custom-icon-class' 
          }
        })
        this.router.navigate(['/AddEmployeeList'])
       }else{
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
        this.router.navigate(['/AddEmployeeList'])
       }
      
    } else {
      this.Toast.showError(response.returnerror, this.Formname);
    }
  }
   }
   displayImage(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.model.Photo = e.target?.result;
      };
      reader.readAsDataURL(file);
    }
  }

  base64ToArrayBuffer(base64:any) {
    var binary_string = window.atob(base64);
    var len = binary_string.length;
    var bytes = new Array(len);
    for (var i = 0; i < len; i++) {
      bytes[i] = binary_string.charCodeAt(i);
    }

    return bytes;
  }

  ReadDoument(event:any){
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      // if (
      //   file.type == 'application/pdf'||
      //   file.type == 'image/jpeg'
      // ) {
      //   if (file.size > this._config.MaxFileSize) {
      //     this.toastr.error(this._config.maxsizeerrormsg, this.Formname);
      //   } else {
      //     this.model.Document = event.target.result;
      //   }
      // } else {
      //   this.Toast.showError('Please select pdf/jpeg file.', this.Formname);
      // }
      reader.onload = (e) => (this.model.Document = reader.result);
      reader.readAsDataURL(file);
    }

  }
  onClear(){
    this.model = new EmployeeModel()
    this.model.Role = ''
  }
}
