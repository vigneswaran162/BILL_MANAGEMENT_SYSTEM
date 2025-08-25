import { Component,Inject  } from '@angular/core';

import { MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';

@Component({
  selector: 'app-add-uom',
  templateUrl: './add-uom.component.html',
  styleUrls: ['./add-uom.component.scss']
})
export class AddUOMComponent {
  Formname ='ADD UOM'

  constructor(
    private dialogRef:MatDialogRef<AddUOMComponent>,
    @Inject(MAT_DIALOG_DATA) public data:any){
      dialogRef.disableClose = true; 
    }



    onClose(){
      this.dialogRef.close();
    }
}
