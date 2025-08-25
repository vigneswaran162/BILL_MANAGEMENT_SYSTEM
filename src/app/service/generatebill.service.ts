import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class GeneratebillService {
  private APIUrl: string;
  constructor(private http:HttpClient) { }


  async GetProducts(): Promise<any> {
    this.APIUrl = 'http://localhost:4000/api/Addproducts/GetAll';
    let res = await this.http.get(this.APIUrl).toPromise()
    return res
}

async GetBillNo(Formname:any): Promise<any> {
  this.APIUrl = 'http://localhost:4000/api/GenBill/BillNo?Formname='+Formname;
  let res = await this.http.get(this.APIUrl).toPromise()
  return res
}
async GetBillReport(BillNo:any){
  this.APIUrl = 'http://localhost:4000/api/GenBill/GetBillReport?BillNo='+BillNo;
  let res = await this.http.get(this.APIUrl).toPromise()
  return res
}
async GetSaleReport(){
  this.APIUrl = 'http://localhost:4000/api/GenBill/DaySaleReport';
  let res = await this.http.get(this.APIUrl).toPromise()
  return res
}

async RevenuWiseReport(from:any,to:any){
  this.APIUrl = 'http://localhost:4000/api/GenBill/RevenueWiseReport?FROMDATE='+ from+'&ToDate=' +to;
  let res = await this.http.get(this.APIUrl).toPromise()
  return res
}

async CRUD(entity:any): Promise<any> {
  if (entity.OpsType == "S") {
    this.APIUrl = 'http://localhost:4000/api/GenBill/Insert';
  }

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
