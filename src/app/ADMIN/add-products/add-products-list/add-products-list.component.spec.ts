import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddProductsListComponent } from './add-products-list.component';

describe('AddProductsListComponent', () => {
  let component: AddProductsListComponent;
  let fixture: ComponentFixture<AddProductsListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AddProductsListComponent]
    });
    fixture = TestBed.createComponent(AddProductsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
