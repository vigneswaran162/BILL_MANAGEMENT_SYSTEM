import { CUSTOM_ELEMENTS_SCHEMA, NgModule, } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LayoutComponent } from './layout/layout.component';
import { BillListComponent } from './bill-list/bill-list.component';
import { AddProductsComponent } from './ADMIN/add-products/add-products.component';
import { AddProductsListComponent } from './ADMIN/add-products/add-products-list/add-products-list.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import {MatButtonModule} from '@angular/material/button';
import {MatInputModule} from '@angular/material/input';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatToolbarModule} from '@angular/material/toolbar';
import {MatSelectModule} from '@angular/material/select';
import {MatNativeDateModule} from '@angular/material/core';
import { FormsModule } from '@angular/forms';
import {MatRadioModule} from '@angular/material/radio';
import { GenerateBillComponent } from './generate-bill/generate-bill.component';
import { HttpClientModule } from  '@angular/common/http';
import { ToastrModule } from 'ngx-toastr';
import { TypeaheadModule } from 'ngx-bootstrap/typeahead';
import { LoginComponent } from './login/login.component';

import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { EmailOTPComponent } from './email-otp/email-otp.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { DashBoardComponent } from './ADMIN/dash-board/dash-board.component';
import { AddUOMComponent } from './ADMIN/add-uom/add-uom.component';
import { ReportComponent } from './ADMIN/report/report.component';
import { AddEmployeeComponent } from './ADMIN/add-employee/add-employee.component';
import {MatCardModule} from '@angular/material/card';
import {MatTooltipModule} from '@angular/material/tooltip';
import {MatDialogModule} from '@angular/material/dialog';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { EmployeelistComponent } from './ADMIN/add-employee/employeelist/employeelist.component';
import { DatePipe } from '@angular/common';
import { SafePipe } from  './login/safepipe';
import { BarchartComponent } from './ADMIN/barchart/barchart.component'; // Adjust the path accordingly
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { ForgotpasswordComponent } from './service/forgotpassword/forgotpassword.component';
import { NgxEchartsModule } from 'ngx-echarts';
import { HeaderComponent } from './ADMIN/header/header.component';


@NgModule({
  declarations: [
    AppComponent,
    AddProductsComponent,
    LayoutComponent,
    BillListComponent,
    GenerateBillComponent,
    LoginComponent,
    ForgotPasswordComponent,
    EmailOTPComponent,
    ResetPasswordComponent,
    DashBoardComponent,
    AddUOMComponent,
    ReportComponent,
    AddEmployeeComponent,
    AddProductsListComponent,
    EmployeelistComponent,
    SafePipe,
    BarchartComponent,
    ForgotpasswordComponent,
    HeaderComponent
    
  

  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatToolbarModule,
    MatSelectModule,
    MatNativeDateModule,
    FormsModule,
    MatRadioModule,
    HttpClientModule,
    MatPaginatorModule,
    MatTableModule,
    TypeaheadModule,
    MatCardModule,
    MatDialogModule,
    
    MatTooltipModule,  
    ToastrModule.forRoot({
      timeOut: 3000,
      positionClass: 'toast-top-right',
      preventDuplicates: true,
    }),
    NgxEchartsModule.forRoot({
      /**
       * This will import all modules from echarts.
       * If you only need custom modules,
       * please refer to [Custom Build] section.
       */
      echarts: () => import('echarts'), // or import('./path-to-my-custom-echarts')
    }),
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA] ,
  providers: [DatePipe],
  bootstrap: [AppComponent]
})
export class AppModule { }
platformBrowserDynamic().bootstrapModule(AppModule);
