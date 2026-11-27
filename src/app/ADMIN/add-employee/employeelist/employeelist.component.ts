import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EmployeeDetailsService } from 'src/app/service/employee-details.service';
import { ToastNotficationService } from 'src/app/service/toast-notfication.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-employeelist',
  templateUrl: './employeelist.component.html',
  styleUrls: ['./employeelist.component.scss']
})
export class EmployeelistComponent implements OnInit {
  _formName = 'Employee LIST'
  dataList: any[] = [];
  filtered: any[] = [];
  loading = true;

  search = '';
  sortKey = 'EmployeeNo';
  sortAsc = true;
  page = 1;
  pageSize = 10;

  @ViewChild('searchInput') searchInput: ElementRef;

  constructor(
    private service: EmployeeDetailsService,
    private toastr: ToastNotficationService,
    private route: ActivatedRoute,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.LoadList()
  }

  get pages() { return Math.max(1, Math.ceil(this.filtered.length / this.pageSize)) }
  get from() { return this.filtered.length ? (this.page - 1) * this.pageSize + 1 : 0 }
  get to() { return Math.min(this.page * this.pageSize, this.filtered.length) }
  get pageRows() { return this.filtered.slice((this.page - 1) * this.pageSize, this.page * this.pageSize) }

  async LoadList() {
    this.loading = true
    let response: any = await this.service.GetAll().catch(err => {
      this.toastr.showError(err.message, this._formName)
    })
    this.loading = false
    if (response != undefined && response.Boolval == true) {
      this.dataList = response.data
      this.apply()
    }
  }

  apply() {
    const q = this.search.trim().toLowerCase()
    let rows = this.dataList.filter(e =>
      !q || [e.EmployeeNo, e.EName, e.PhoneNo, e.EmailId].some(v => String(v ?? '').toLowerCase().includes(q)))
    rows = rows.sort((a, b) => {
      const r = String(a[this.sortKey] ?? '').localeCompare(String(b[this.sortKey] ?? ''), undefined, { numeric: true })
      return this.sortAsc ? r : -r
    })
    this.filtered = rows
    if (this.page > this.pages) this.page = this.pages
  }

  onSearch(v: string) { this.search = v; this.page = 1; this.apply() }
  setPageSize(n: number) { this.pageSize = n; this.page = 1 }

  sortBy(key: string) {
    this.sortAsc = this.sortKey === key ? !this.sortAsc : true
    this.sortKey = key
    this.apply()
  }
  icon(key: string) {
    return this.sortKey !== key ? 'fa-sort' : this.sortAsc ? 'fa-sort-up' : 'fa-sort-down'
  }

  initials(name: string) {
    return (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()
  }

  onEdit(id: any): void {
    this.router.navigate(['/Add-Employee', id], { relativeTo: this.route });
  }
  onCreate(): void {
    this.router.navigate(['/Add-Employee', '0'], { relativeTo: this.route });
  }

  async onDelete(e: any) {
    const ok = await Swal.fire({
      title: `Delete ${e.EName}?`,
      text: 'This cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#a6473f',
      confirmButtonText: 'Delete',
    })
    if (!ok.isConfirmed) return
    let response: any = await this.service.CRUD({ EmployeeNo: e.EmployeeNo, OpsType: 'V' }).catch(err => {
      this.toastr.showError(err.message, this._formName)
    })
    if (response?.Boolval == true) {
      this.toastr.showSuccess?.('Employee deleted', this._formName)
      this.LoadList()
    } else if (response) {
      this.toastr.showError(response.returnerror, this._formName)
    }
  }
}