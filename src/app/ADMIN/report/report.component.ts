import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ReportModel } from 'src/app/Models/ReportModel';
import { PrintpdfService } from 'src/app/service/printpdf.service';
import { ReportService } from 'src/app/service/report.service';
// import $ from 'jquery';
 declare var $: any;
import { ToastNotficationService } from 'src/app/service/toast-notfication.service';

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss']
})
export class ReportComponent implements OnInit {
  Formname ='REPORT'
  model:ReportModel;
  box:any;
  CurrentDate:any
  dataTable:any;
  constructor(private tosatr:ToastNotficationService,
    private service:ReportService,
    private printService:PrintpdfService,
    private datePipe: DatePipe){}
  ngOnInit(): void {
    this.model = new ReportModel();
    this.GetCurrentDate()

    this.dataTable = $('#dtBasicExample').DataTable();
    $('.dataTables_length').addClass('bs-select');
  }

   
  
  GetCurrentDate(){
    let date = new Date()
    this.model.StartDate = date;
    this.model.ToDate = date;
    this.CurrentDate = date;
  }

  formvalidation(){
    if( this.model.StartDate == undefined || this.model.StartDate == null){
      this.tosatr.showWarning('From Date Cannot Be Blank',this.Formname)
     return false
    }
    if( this.model.ToDate == undefined || this.model.ToDate == null){
      this.tosatr.showWarning('To Date Cannot Be Blank',this.Formname)
      return false
    }
    return true
  }
  async onSubmit(){
    if(this.formvalidation()== true){
      const fromDate = this.datePipe.transform(this.model.StartDate, 'yyyy-MM-dd');
      const todate = this.datePipe.transform(this.model.ToDate, 'yyyy-MM-dd');
      let response:any = await this.service.DateWiseReport('2023-11-04','2023-11-04').catch(err=>{
        this.tosatr.showError(err.message,this.Formname)
      })
      if(response != undefined){
           this.box = response
        }else{
          this.tosatr.showError(response.Error,this.Formname)
        }
      
    }
  }


  printToPdf(): void {
    this.printService.printToPdf('pdf-content', 'output.pdf', 80, 200);

  }
}
