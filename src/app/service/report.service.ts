import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private APIUrl: string;
  constructor(private http:HttpClient) { }


  async DateWiseReport(from:any,to:any){
    this.APIUrl = 'http://localhost:4000/api/Report/GetReportDateWise?FromDate='+ from+'&ToDate=' +to;
    let res = await this.http.get(this.APIUrl).toPromise()
    return res
  }
}
