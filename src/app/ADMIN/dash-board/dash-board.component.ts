import { Component } from '@angular/core';

@Component({
  selector: 'app-dash-board',
  templateUrl: './dash-board.component.html',
  styleUrls: ['./dash-board.component.scss']
})
export class DashBoardComponent {
  Formname = 'ADMIN DASHBOARD'
  name = 'Admin'

  cards = [
    { title: 'Billing', text: 'Create a new bill and take payment', icon: 'fa-receipt', link: '/Bill', tone: 't-blue' },
    { title: 'Items', text: 'Manage the item master and pricing', icon: 'fa-boxes-stacked', link: '/AddItemList', tone: 't-green' },
    { title: 'Employees', text: 'Add staff and manage their access', icon: 'fa-users', link: '/AddEmployeeList', tone: 't-violet' },
    { title: 'Sales report', text: 'Date-wise bill details', icon: 'fa-file-lines', link: '/Report', tone: 't-orange' },
    { title: 'Analytics', text: 'Revenue and sales charts', icon: 'fa-chart-column', link: '/bar', tone: 't-pink' },
    { title: 'Add item', text: 'Create a new product quickly', icon: 'fa-circle-plus', link: '/Add-Item/0', tone: 't-teal' },
    { title: 'Add employee', text: 'Register a new team member', icon: 'fa-user-plus', link: '/Add-Employee/0', tone: 't-indigo' },
  ]

  constructor() {
    try {
      const u = JSON.parse(localStorage.getItem('user') || 'null')
      if (u?.EName) this.name = u.EName
    } catch { }
  }
}
