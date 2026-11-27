import { API_BASE } from './api.config';
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class GeneratebillService {
  private APIUrl: string;
  constructor(private http:HttpClient) { }


  // all saved bills (existing endpoint) - used by the dashboard summary
  async GetAllBills(): Promise<any> {
    this.APIUrl = API_BASE + '/api/GenBill/GetAll';
    let res = await this.http.get(this.APIUrl).toPromise()
    return res
  }

  // bill list actions (only these two changes are allowed on a saved bill)
  async CancelBill(entity: any): Promise<any> {
    this.APIUrl = API_BASE + '/api/GenBill/Cancel';
    return await this.http.post(this.APIUrl, entity).toPromise()
  }

  async UpdatePayment(entity: any): Promise<any> {
    this.APIUrl = API_BASE + '/api/GenBill/UpdatePayment';
    return await this.http.post(this.APIUrl, entity).toPromise()
  }

  async GetProducts(): Promise<any> {
    this.APIUrl = API_BASE + '/api/Addproducts/GetAll';
    let res = await this.http.get(this.APIUrl).toPromise()
    return res
}

async GetBillNo(Formname:any): Promise<any> {
  this.APIUrl = API_BASE + '/api/GenBill/BillNo?Formname='+Formname;
  let res = await this.http.get(this.APIUrl).toPromise()
  return res
}
async GetBillReport(BillNo:any){
  this.APIUrl = API_BASE + '/api/GenBill/GetBillReport?BillNo='+BillNo;
  let res = await this.http.get(this.APIUrl).toPromise()
  return res
}
async GetSaleReport(){
  this.APIUrl = API_BASE + '/api/GenBill/DaySaleReport';
  let res = await this.http.get(this.APIUrl).toPromise()
  return res
}

async RevenuWiseReport(from:any,to:any){
  this.APIUrl = API_BASE + '/api/GenBill/RevenueWiseReport?FROMDATE='+ from+'&ToDate=' +to;
  let res = await this.http.get(this.APIUrl).toPromise()
  return res
}

async CRUD(entity:any): Promise<any> {
  if (entity.OpsType == "S") {
    this.APIUrl = API_BASE + '/api/GenBill/Insert';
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
