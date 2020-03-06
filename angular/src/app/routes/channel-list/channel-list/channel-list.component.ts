import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { _HttpClient, ModalHelper } from '@delon/theme';
import { STColumn, STComponent } from '@delon/abc';
import { SFSchema } from '@delon/form';
import { ChannelListChannelListEditComponent } from './edit/edit.component';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';

@Component({
  selector: 'app-channel-list-channel-list',
  templateUrl: './channel-list.component.html',
})
export class ChannelListChannelListComponent implements OnInit {
  url = `/api/manage/channel/list`;
  @ViewChild('st', { static: false }) st: STComponent;
  columns: STColumn[] = [
    { title: 'Name', index: 'name' },
    { title: 'Is Active', index: 'status' },
    { title: 'Description', index: 'description' },
    { title: 'creatorEmail', index: 'creatorEmail' },
    { title: 'time', type: 'date', index: 'updatedAt' },
    {
      title: 'Action',
      buttons: [
        {
          text: 'edit', type: 'modal',
          modal: {
            component: ChannelListChannelListEditComponent,
          },
          click: (record) => this.getData()
        },
        { text: 'View', click: (item: any) => this.moveTo(`/channel/${item._id}/stream`) },
      ]
    }
  ];
  loading: boolean;
  data: any;

  constructor(
    private http: _HttpClient,
    private modal: ModalHelper,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) { }

  ngOnInit() {
    this.getData();
  }

  add() {
    this.modal
      .createStatic(ChannelListChannelListEditComponent, { i: { id: 0 } })
      .subscribe(() => {
        this.getData();
      });
  }

  moveTo(url: string) {
    if (url) {
      console.log(url);
      this.router.navigate([url]);
    }
  }

  getData() {
    this.loading = true;
    this.http
      .get(this.url)
      .pipe(
        tap(() => (this.loading = false)),
      )
      .subscribe(res => {
        this.data = (res && res.data) || [];
        this.cdr.detectChanges();
      });
  }
}
