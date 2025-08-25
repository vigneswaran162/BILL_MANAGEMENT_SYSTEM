import {AfterViewInit, Component, ElementRef, Input, ViewChild} from '@angular/core';
import {MatPaginator, MatPaginatorModule} from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';
import { AddProductsService } from 'src/app/service/add-products.service';
import { ToastNotficationService } from 'src/app/service/toast-notfication.service';

@Component({
  selector: 'app-add-products-list',
  templateUrl: './add-products-list.component.html',
  styleUrls: ['./add-products-list.component.scss']
})
export class AddProductsListComponent {
  dataSource: any;
  _formName = 'ADD PRODUCTS LIST'
  displayedColumns = ['itemname','uom','rate','actions'];
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('searchInput', { static: true }) searchInput: ElementRef;
  _dataListLength: any;
  @Input('focuMe') isFocused: boolean;
  @ViewChild('input') _el: ElementRef;
  dataList: any;
  constructor(
    private service:AddProductsService,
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
      this.router.navigate(['/Add-Item',id.id], { relativeTo: this.route });
    }
    onCreate(): void {
      this.router.navigate(['/Add-Item', '0'], { relativeTo: this.route });
    }
}
