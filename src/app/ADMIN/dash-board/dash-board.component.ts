import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dash-board',
  templateUrl: './dash-board.component.html',
  styleUrls: ['./dash-board.component.scss']
})
export class DashBoardComponent {
  Formname='ADMIN DASHBOARD'

  constructor(
    private router:Router,
  ){}


  navigatepage(type:any){
   if(type == 'additem'){
    this.router.navigate(['/AddItemList'])
   }
   if(type == 'bar'){
    this.router.navigate(['/bar'])
   }
   if(type == 'report'){
    this.router.navigate(['/Report'])
   }
   if(type == 'addemp'){
    this.router.navigate(['/AddEmployeeList'])
   }
  }
  
  
}
