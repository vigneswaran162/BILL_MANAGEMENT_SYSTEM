import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LoginAuthService } from '../service/login-auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const service = inject(LoginAuthService);
  if(service.isloggedin()){
    return true;
  }else{
    router.navigate([''])
    return false;
  }
  
 
};
