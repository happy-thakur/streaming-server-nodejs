import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { _HttpClient, ModalHelper } from '@delon/theme';
import { STColumn, STComponent } from '@delon/abc';
import { SFSchema } from '@delon/form';
import { Router, ActivatedRoute } from '@angular/router';
import { StreamStreamAddComponent } from '../stream-add/stream-add.component';
import { tap } from 'rxjs/operators';

@Component({
  selector: 'app-stream-stream',
  templateUrl: './stream.component.html',
})
export class StreamStreamComponent implements OnInit {
  url = `/api/manage/stream/list`;

  @ViewChild('st', { static: false }) st: STComponent;
  columns: STColumn[] = [
    { title: 'Name', index: 'name' },
    { title: 'Stream Key', index: 'streamKey' },
    { title: 'Is Active', index: 'status' },
    { title: 'Description', index: 'description' },
    { title: 'Creator', index: 'creatorEmail' },
    { title: 'Is Streaming', index: 'isStreaming' },
    { title: 'Is Recording', index: 'recordingInstance', render: 'custom', },
    { title: 'Update time', type: 'date', index: 'updatedAt' },
    {
      title: 'Action',
      buttons: [
        {
          text: 'edit', type: 'modal',
          modal: {
            component: StreamStreamAddComponent,
          },
          click: (record) => this.getData()
        },
        { text: 'View', click: (item: any) => this.moveTo(`/channel/${this.params.channelId}/stream/${item._id}`) },
      ]
    }
  ];
  params: any = {};
  loading: boolean;
  data: any;

  constructor(
    private http: _HttpClient,
    private modal: ModalHelper,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,

  ) { }

  ngOnInit() {
    this.params = this.route.snapshot.params;
    this.getData();
  }

  add(key?: any) {
    this.modal
      .createStatic(StreamStreamAddComponent, { record: { channelId: this.params.channelId } })
      .subscribe(() => {
        this.getData();
      });
  }


  moveTo(url: string) {
    if (url) {
      console.log(url);
      this.router.navigate([url], { relativeTo: this.route });
    }
  }

  getData() {
    if (this.params && this.params.channelId) {
      this.loading = true;
      this.http
        .get(`/api/manage/stream/${this.params.channelId}/list`)
        .pipe(
          tap(() => (this.loading = false)),
        )
        .subscribe(res => {
          this.data = (res && res.data) || [];
          this.cdr.detectChanges();
        });
    }
  }
}
