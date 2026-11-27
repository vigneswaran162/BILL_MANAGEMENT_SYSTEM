import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GenerateBillComponent } from './generate-bill/generate-bill.component';
import { LoginComponent } from './login/login.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { EmailOTPComponent } from './email-otp/email-otp.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { DashBoardComponent } from './ADMIN/dash-board/dash-board.component';
import { AddUOMComponent } from './ADMIN/add-uom/add-uom.component';
import { ReportComponent } from './ADMIN/report/report.component';
import { AddEmployeeComponent } from './ADMIN/add-employee/add-employee.component';
import { EmployeelistComponent } from './ADMIN/add-employee/employeelist/employeelist.component';
import { AddProductsListComponent } from './ADMIN/add-products/add-products-list/add-products-list.component';
import { AddProductsComponent } from './ADMIN/add-products/add-products.component';
import { LayoutComponent } from './layout/layout.component';
import { BillListComponent } from './bill-list/bill-list.component';
import { BarchartComponent } from './ADMIN/barchart/barchart.component';

const routes: Routes = [
  { path: '', pathMatch: 'full', component: LoginComponent },
  { path: 'forgort-password', component: ForgotPasswordComponent },
  { path: 'Get-OTP', component: EmailOTPComponent },
  { path: 'Reset-Password/:id', component: ResetPasswordComponent },
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: 'DashBoard', component: DashBoardComponent },
      { path: 'Bill', component: GenerateBillComponent },
      { path: 'BillList', component: BillListComponent },
      { path: 'AddItemList', component: AddProductsListComponent },
      { path: 'Add-Item/:id', component: AddProductsComponent },
      { path: 'AddProducts', redirectTo: 'Add-Item/0', pathMatch: 'full' },
      { path: 'Add-UOM', component: AddUOMComponent },
      { path: 'AddEmployeeList', component: EmployeelistComponent },
      { path: 'Add-Employee/:id', component: AddEmployeeComponent },
      { path: 'Report', component: ReportComponent },
      { path: 'bar', component: BarchartComponent },
    ]
  },
  { path: '**', redirectTo: '' },
];
@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
