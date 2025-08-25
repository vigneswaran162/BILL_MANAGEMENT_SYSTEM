import { Component,ElementRef,Input,OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';
import { AddProductsService } from 'src/app/service/add-products.service';
import { EmployeeDetailsService } from 'src/app/service/employee-details.service';
import { ToastNotficationService } from 'src/app/service/toast-notfication.service';

@Component({
  selector: 'app-employeelist',
  templateUrl: './employeelist.component.html',
  styleUrls: ['./employeelist.component.scss']
})
export class EmployeelistComponent {
   
  EmployeeDet:any;

  dataSource: any;
  _formName = 'Employee LIST'
  displayedColumns = ['EmployeeNo','EName','PhoneNo','actions',];
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('searchInput', { static: true }) searchInput: ElementRef;
  _dataListLength: any;
  @Input('focuMe') isFocused: boolean;
  @ViewChild('input') _el: ElementRef;
  dataList: any;
  constructor(
    private service:EmployeeDetailsService,
    private toastr:ToastNotficationService,
    private route: ActivatedRoute,
    private router: Router,
  ){
    this.LoadList()
  }

  ngAfterViewInit() {
    this._el.nativeElement.focus();
    this.LoadList()
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  async LoadList(){
    let response:any = await this.service.GetAll().catch(err=>{
        this.toastr.showError(err.returnerror,this._formName)
        
      })
      
      if(response !=undefined){
        if(response.Boolval == true){
          this.dataList = response.data;
          this.dataSource = new MatTableDataSource(response.data);
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this._dataListLength = response.length;
          this.dataSource.paginator.length = response.length;
        
        }
      }
    }


    onEdit(id: any): void {
      console.log(id);
      this.router.navigate(['/Add-Employee',id], { relativeTo: this.route });
    }
    onCreate(): void {
      this.router.navigate(['/Add-Employee', '0'], { relativeTo: this.route });
    }
}
