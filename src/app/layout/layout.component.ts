import { Component, HostListener } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

interface NavItem { label: string; icon: string; link?: string; children?: { label: string; icon: string; link: string }[]; }

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss']
})
export class LayoutComponent {
  open = false;          // mobile menu
  openMenu = '';         // open dropdown label
  user: any = null;

  private adminMenu: NavItem[] = [
    { label: 'Dashboard', icon: 'fa-gauge-high', link: '/DashBoard' },
    { label: 'Billing', icon: 'fa-receipt', link: '/Bill' },
    { label: 'Bill List', icon: 'fa-file-invoice', link: '/BillList' },
    {
      label: 'Masters', icon: 'fa-layer-group', children: [
        { label: 'Item list', icon: 'fa-boxes-stacked', link: '/AddItemList' },
        { label: 'Add item', icon: 'fa-circle-plus', link: '/Add-Item/0' },
        { label: 'Employee list', icon: 'fa-users', link: '/AddEmployeeList' },
        { label: 'Add employee', icon: 'fa-user-plus', link: '/Add-Employee/0' },
      ]
    },
    {
      label: 'Reports', icon: 'fa-chart-line', children: [
        { label: 'Sales report', icon: 'fa-file-lines', link: '/Report' },
        { label: 'Analytics', icon: 'fa-chart-column', link: '/bar' },
      ]
    },
  ];
  private cashierMenu: NavItem[] = [
    { label: 'Billing', icon: 'fa-receipt', link: '/Bill' },
    { label: 'Bill List', icon: 'fa-file-invoice', link: '/BillList' },
  ];

  constructor(private router: Router) {
    this.readUser()
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      this.open = false
      this.openMenu = ''
      this.readUser()
    })
  }

  private readUser() {
    try { this.user = JSON.parse(localStorage.getItem('user') || 'null') } catch { this.user = null }
  }

  get isAdmin() { return String(this.user?.Role || '').toLowerCase() === 'admin' }
  get menu(): NavItem[] { return this.isAdmin ? this.adminMenu : this.cashierMenu }
  get initials() {
    return String(this.user?.EName || 'U').split(/\s+/).filter(Boolean).slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()
  }

  toggle(label: string, ev: Event) {
    ev.stopPropagation()
    this.openMenu = this.openMenu === label ? '' : label
  }

  @HostListener('document:click')
  closeMenus() { this.openMenu = '' }

  logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    this.router.navigate([''])
  }
}
