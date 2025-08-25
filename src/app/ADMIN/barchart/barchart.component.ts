import { DatePipe } from '@angular/common';
import { NgModule, Component, enableProdMode, OnInit } from '@angular/core';
import { EChartsOption } from 'echarts';
import { GeneratebillService } from 'src/app/service/generatebill.service';

@Component({
  selector: 'app-barchart',
  templateUrl: './barchart.component.html',
  styleUrls: ['./barchart.component.scss']
})
export class BarchartComponent implements OnInit {
  option: any;
  startDate:any;
  endDate:any;
  option1:any;
  constructor(
    private service:GeneratebillService,
    private datePipe: DatePipe
  ){}

  ngOnInit(): void {
    this.GetSaleReport()
  }


  handleDateChange(event: any) {
    this.startDate = this.datePipe.transform(this.startDate, 'yyyy-MM-dd');
    this.endDate = this.datePipe.transform(this.endDate, 'yyyy-MM-dd');
    if(this.startDate == this.endDate){
      this.endDate = null;
    }
    console.log('Date range changed:', event);
    const sevenDaysAfter = new Date(this.startDate);
    sevenDaysAfter.setDate(sevenDaysAfter.getDate() + 7);
    this.endDate = this.datePipe.transform(sevenDaysAfter, 'yyyy-MM-dd');
    this.RevenueWiseReport()
   
  }

  async RevenueWiseReport(){
    this.startDate = this.datePipe.transform(this.startDate, 'yyyy-MM-dd');
    this.endDate = this.datePipe.transform(this.endDate, 'yyyy-MM-dd');
    let response:any = await this.service.RevenuWiseReport(this.startDate,this.endDate).catch(err=>{
      alert(err.message)
    })
    if(response != undefined){
      this.option1 ={

        title: {
          text: 'Date Wise Revenue Report',
          subtext: 'Happy Cup',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: [
          {
            type: 'category',
            data:  response.data.map((item: any) => item.date_created),
            axisTick: {
              alignWithLabel: true
            }
          }
        ],
        yAxis: [
          {
            type: 'value'
          }
        ],
        series: [
          {
            name: 'Direct',
            type: 'bar',
            barWidth: '60%',
            data: response.data.map((item: any) => item.TotalAmount),
          }
        ]
      };
     
    }
  }

 async GetSaleReport(){
    let response:any = await this.service.GetSaleReport().catch(err=>{
      alert(err.message)
    })
    if(response != undefined){
      this.option = {
        title: {
          text: 'Today Revenue  Report',
          subtext: 'Happy Cup',
          left: 'center'
        },
        tooltip: {
          trigger: 'item'
        },
        legend: {
          orient: 'vertical',
          left: 'left'
        },
        series: [
          {
            name: 'Access From',
            type: 'pie',
            radius: '50%',
            data:response.data.map((i:any) => ({ value: i.SellingPrice,count: i.SellingCount,  name: i.ItemName,  })),
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }
        ]
      };
    }
  }

  // option1:EChartsOption = {

  //   title: {
  //     text: 'Date Wise Revenue Report',
  //     subtext: 'Happy Cup',
  //     left: 'center'
  //   },
  //   tooltip: {
  //     trigger: 'axis',
  //     axisPointer: {
  //       type: 'shadow'
  //     }
  //   },
  //   grid: {
  //     left: '3%',
  //     right: '4%',
  //     bottom: '3%',
  //     containLabel: true
  //   },
  //   xAxis: [
  //     {
  //       type: 'category',
  //       data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  //       axisTick: {
  //         alignWithLabel: true
  //       }
  //     }
  //   ],
  //   yAxis: [
  //     {
  //       type: 'value'
  //     }
  //   ],
  //   series: [
  //     {
  //       name: 'Direct',
  //       type: 'bar',
  //       barWidth: '60%',
  //       data: [10, 52, 200, 334, 390, 330, 220]
  //     }
  //   ]
  // };
  option2:EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      top: '5%',
      left: 'center'
    },
    series: [
      {
        name: 'Access From',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 40,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 1048, name: 'Search Engine' },
          { value: 735, name: 'Direct' },
          { value: 580, name: 'Email' },
          { value: 484, name: 'Union Ads' },
          { value: 300, name: 'Video Ads' }
        ]
      }
    ]
  };
  


}
