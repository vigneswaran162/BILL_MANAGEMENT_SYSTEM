import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class EmployeeDetailsService {
  private APIUrl: string;
  constructor(private http:HttpClient) { }


async GetAll(): Promise<any> {
    this.APIUrl = 'http://localhost:4000/api/Employee/GetAll';
    let res = await this.http.get(this.APIUrl).toPromise()
    return res
}
async GetById(id:any): Promise<any> {
  this.APIUrl = 'http://localhost:4000/api/Employee/GetById?EmployeeNo='+id;
  let res = await this.http.get(this.APIUrl).toPromise()
  return res
}

async CRUD(entity:any): Promise<any> {

  let headers = new HttpHeaders({
    'Content-Type': 'application/json',
    Accept: 'application/json',
  });
  let options = {
    headers: headers,
  };

  if (entity.OpsType == "S") {
    this.APIUrl = 'http://localhost:4000/api/Employee/Insert';
  }
  else if (entity.OpsType == "U") {
    this.APIUrl = 'http://localhost:4000/api/Employee/Update';
  }
  else if (entity.OpsType == "V") {
    this.APIUrl = 'http://localhost:4000/api/Employee/Delete';
  }

  let resp = await this.http.post<any>(this.APIUrl, entity, options).toPromise();
     return resp
}
}
