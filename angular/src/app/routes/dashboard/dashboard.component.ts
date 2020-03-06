import { Component, OnInit } from '@angular/core';
import { _HttpClient } from '@delon/theme';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  serverInfo: any;
  memPercentage: any = 0;
  clients = [];

  constructor(private http: _HttpClient) { }

  ngOnInit() {
    this.getServerStat();
  }

  getServerStat() {
    this.http.get(`/api/server`)
      .subscribe((data) => {
        this.serverInfo = data || {};
        if (this.serverInfo.mem && this.serverInfo.mem.totle) {
          this.memPercentage = ((this.serverInfo.mem.free * 100) / this.serverInfo.mem.totle).toFixed(2);
        }
        if (this.serverInfo && this.serverInfo.clients) {
          // tslint:disable-next-line:forin
          for (const i in this.serverInfo.clients) {
            this.clients.push({
              x: i,
              y: this.serverInfo.clients[i]
            });
          }
        }
      });
  }
}
