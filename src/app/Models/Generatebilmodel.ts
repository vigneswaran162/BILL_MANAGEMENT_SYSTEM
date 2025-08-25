export class GenerateBillModel{
    BillNo:string;
    Date:any;
    Time:string;
    PayementMode:string;
    Cash:number;
    Balance:number;
    TotalAmount:number;
    CreateBy:string;
    ItemDet:ItemDetModel[];
    CreatedBy:string;
    OpsType: string;
}
export class ItemDetModel{
   BillNo:string;
   ItemName:string;
   UOM:string;
   Quantity:number;
   Rate:number;
   Amount:number;
}