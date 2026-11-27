import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoginAuthService } from '../service/login-auth.service';
import { LoginModel } from '../Models/LoginModel';
import { ToastNotficationService } from '../service/toast-notfication.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
model:LoginModel

password:string;

show = false;
loading = false;

// shown on the login page because this is a demo site
demo = { email: 'vigneswaran162@gmail.com', password: '123456' }



  constructor(
    private router:Router,
    private service:LoginAuthService,
    private toastr:ToastNotficationService
  ){}

ngOnInit(): void {
  this.model = new LoginModel()
  this.password = 'password';
}
 
formvalidation(){
  if(this.model.EmailId == '' || this.model.EmailId == undefined || this.model.EmailId == null){
    this.toastr.showError('Email ID Cannot be Blank','')
    return false
  }
  if(this.model.Password == '' || this.model.Password == undefined || this.model.Password == null){
    this.toastr.showError('Password Cannot be Blank','')
    return false
  }
  return true
}
 

preparemodel(){
  const Mod = new LoginModel();
  Mod.EmailId = this.model.EmailId;
  Mod.Password = this.model.Password;
  return Mod
}

 async onSubmit(){
  if(this.formvalidation()== true){
    const editmod = this.preparemodel()
    let response = await  this.service.GetAuth(editmod).catch(err=>{
      this.toastr.showError(err.message,'')
    })
    if(response !=undefined){
      if(response.BoolVal == true){
        const token = response.Token
        localStorage.setItem('token', response.Token);
        let verify:any = await this.service.VerifyToken().catch(err=>{
          this.toastr.showError(err.message,'')
        })
        if(verify != undefined){
          if(verify.BoolVal == true){
            let user = response.user
            localStorage.setItem('user', JSON.stringify(user));
            if(user.Role == 'admin'){
              this.router.navigate(['/DashBoard'])
            }else{
              this.router.navigate(['/Bill'])
            } 
          
          }else{
            this.router.navigate([''])
            this.toastr.showError(verify.Error,'')
          }
        }
      }else{
        this.toastr.showError(response.Error,'')
      }
    }
  }
}

fillDemo() {
  this.model.EmailId = this.demo.email
  this.model.Password = this.demo.password
}

async submit() {
  if (this.loading) return
  this.loading = true
  try { await this.onSubmit() } finally { this.loading = false }
}

onClick() {
  if (this.password === 'password') {
    this.password = 'text';
    this.show = true;
  } else {
    this.password = 'password';
    this.show = false;
  }
}


}
