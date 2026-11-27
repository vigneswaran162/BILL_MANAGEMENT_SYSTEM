import { HttpClient ,HttpHeaders} from '@angular/common/http';
import { API_BASE } from './api.config';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ForgotpasswordService {
  private APIUrl: string;
  constructor(private http:HttpClient) { }
  
  async GetAll(): Promise<any> {
    this.APIUrl = API_BASE + '/api/Employee/GetAll';
    let res = await this.http.get(this.APIUrl).toPromise()
    return res
}

  async emailidcheck(entity:any){
    this.APIUrl = API_BASE + '/api/password/ForgotPassword';

    let headers = new HttpHeaders({
      'content-Type': 'application/json',
      Accept: 'application/json',
    });
    let options = {
      headers: headers,
    };
    let res = await this.http.post(this.APIUrl, entity, options).toPromise()
    return res;
  }
  async OTPcheck(entity:any){
    this.APIUrl = API_BASE + '/api/password/OTPCheck';

    let headers = new HttpHeaders({
      'content-Type': 'application/json',
      Accept: 'application/json',
    });
    let options = {
      headers: headers,
    };
    let res = await this.http.post(this.APIUrl, entity, options).toPromise()
    return res;
  }

  async ResetPassword(entity:any){
    this.APIUrl = API_BASE + '/api/password/ResetPassword';

    let headers = new HttpHeaders({
      'content-Type': 'application/json',
      Accept: 'application/json',
    });
    let options = {
      headers: headers,
    };
    let res = await this.http.post(this.APIUrl, entity, options).toPromise()
    return res;
  }
}
