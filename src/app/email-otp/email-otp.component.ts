import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { OTPCheckModel } from '../Models/ForgotPasswordmodel';
import { ForgotpasswordService } from '../service/forgotpassword.service';
import { ToastNotficationService } from '../service/toast-notfication.service';

@Component({
  selector: 'app-email-otp',
  templateUrl: './email-otp.component.html',
  styleUrls: ['./email-otp.component.scss']
})
export class EmailOTPComponent implements OnInit {
   
  model:OTPCheckModel
  loading = false
  constructor(
    private router:Router,
    private toastr:ToastNotficationService,
    private service:ForgotpasswordService
  ){}
 ngOnInit(): void {
  this.model = new OTPCheckModel()
 }
   

 formValidation(){
  if(this.model.OTP == null || this.model.OTP == undefined){
    this.toastr.showError('OTP Number Cannot Be Blank','')
    return false
  }
  return true
 }

 preparemodel(){
  const mod = new OTPCheckModel()
  mod.OTP = this.model.OTP
  return mod
 }


  async Submit(){
    if(this.formValidation()== true){
      if(this.loading) return
      this.loading = true
      const edimod = this.preparemodel()
      let response:any = await this.service.OTPcheck(edimod).catch(err=>{
        this.toastr.showError(err.message,'')
      })
      this.loading = false
      if(response != undefined){
          if(response.Boolval == true){
            let emailid = response.data.email
            this.router.navigate(['/Reset-Password',emailid])
          }else{
            this.toastr.showError(response.Message,'')
          }
      }
    }
  }
 
}
