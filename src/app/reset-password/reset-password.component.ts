import { Component, OnInit } from '@angular/core';
import { ResetPasswordModel } from '../Models/ForgotPasswordmodel';
import { ActivatedRoute, Router } from '@angular/router';
import { ForgotpasswordService } from '../service/forgotpassword.service';
import { ToastNotficationService } from '../service/toast-notfication.service';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss']
})
export class ResetPasswordComponent implements OnInit{
  model:ResetPasswordModel
  EmailId:any;
  show = false;
  loading = false;
  constructor(
    private router:Router,
    private toastr:ToastNotficationService,
    private service:ForgotpasswordService,
    private route:ActivatedRoute
  ){}
  ngOnInit(): void {
    this.EmailId = this.route.snapshot.paramMap.get('id');
    this.model = new ResetPasswordModel()
  }
  FormValidation(){
    if(this.model.Password == ' '|| this.model.Password == null || this.model.Password == undefined){
      this.toastr.showError('Password Cannot Be Blank','')
      return false
    }
    if(this.model.ConfrimPassword == ' '|| this.model.ConfrimPassword == null || this.model.ConfrimPassword == undefined){
      this.toastr.showError('Confrim Password Cannot Be Blank','')
      return false
    }
    return true
  }
  preparemodel(){
    const mod = new ResetPasswordModel()
    mod.EmailId = this.EmailId,
    mod.Password = this.model.Password,
    mod.ConfrimPassword = this.model.ConfrimPassword
    return mod
  }
  async OnSubmit(){
    if(this.FormValidation()== true){
    if(this.loading) return
    if(this.model.Password !== this.model.ConfrimPassword){
      this.toastr.showError('Password and Confirm Password do not match','')
      return
    }
    this.loading = true
    const editmod = this.preparemodel()
    let response:any = await this.service.ResetPassword(editmod).catch(err=>{
      this.toastr.showError(err.message,'')
    })
    this.loading = false
    if(response?.Boolval == true){
      this.toastr.showSuccess('Sucessfully Updated Please Login','')
      this.router.navigate([''])
    }else if(response){
      this.toastr.showError(response.Message,'')
    }
    }
  }

  OnConfrimPassword(){

  }

}
