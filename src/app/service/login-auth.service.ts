import { API_BASE } from './api.config';
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class LoginAuthService {

  private APIUrl: string;
  constructor(private http:HttpClient) { }


  async VerifyToken(){
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    this.APIUrl = API_BASE + '/api/login/verifytoken';
    let res = await this.http.get(this.APIUrl, { headers }).toPromise()
    return res
  }

  

async GetAuth(entity:any): Promise<any> {
  this.APIUrl = API_BASE + '/api/login/Auth';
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

isloggedin(){
  return localStorage.getItem("token")
}
}
