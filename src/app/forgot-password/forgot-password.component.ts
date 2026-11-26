import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastNotficationService } from '../service/toast-notfication.service';
import { ForgotpasswordService } from '../service/forgotpassword.service';
import { ForgotPasswordModel } from '../Models/ForgotPasswordmodel';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss']
})
export class ForgotPasswordComponent implements OnInit {

  EmailId:string;
  loading = false;
   model:ForgotPasswordModel
  constructor(
    private router:Router,
    private toastr:ToastNotficationService,
    private service:ForgotpasswordService
  ){}
   
ngOnInit(): void {
  this.model = new ForgotPasswordModel()
}
  formvalidation(){
    if(this.model.EmailId == '' || this.model.EmailId == null || this.model.EmailId == undefined){
      this.toastr.showWarning('Email ID Cannot Be Blank','')
      return false
    }
    return true
  }


  preparemodel(){
    const mod = new ForgotPasswordModel();
    mod.EmailId = this.model.EmailId
    return mod
  }


OnblurEmail(event:any){
   let item = event.target.Value
   
}
GetEmployee(){
  
}
async GetOTP(){
    if(this.loading) return
    if(this.formvalidation() == true){
      this.loading = true
      const editmod = this.preparemodel()
    let response:any = await this.service.emailidcheck(editmod).catch(err=>{
      this.toastr.showError(err.message,'')
    })
    this.loading = false
    if(response != undefined){
      if(response.Boolval == true){
        sessionStorage.setItem('resetEmail', this.model.EmailId)
        this.router.navigate(['/Get-OTP'])
      }else{
        this.toastr.showError(response.msg,'')
        this.model.EmailId = ''
      }
      
    }
   
    }
  }
}
