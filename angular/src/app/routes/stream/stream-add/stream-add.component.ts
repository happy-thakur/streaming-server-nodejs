import { Component, OnInit, ViewChild } from '@angular/core';
import { NzModalRef, NzMessageService } from 'ng-zorro-antd';
import { _HttpClient } from '@delon/theme';
import { SFSchema, SFUISchema } from '@delon/form';
import * as uuid from 'uuid';

@Component({
  selector: 'app-stream-stream-add',
  templateUrl: './stream-add.component.html',
})
export class StreamStreamAddComponent implements OnInit {
  record: any = {};
  i: any;
  schema: SFSchema = {
    properties: {
      name: { type: 'string', title: 'Name' },
      streamKey: { type: 'string', title: 'Stream Key', default: uuid.v4() },
      status: {
        type: 'boolean',
        title: 'Active',
        default: true
      },
      description: { type: 'string', title: 'description', maxLength: 140 },
    },
    required: ['name', 'streamKey'],
  };
  ui: SFUISchema = {
    '*': {
      spanLabelFixed: 100,
      grid: { span: 12 },
    },
    $streamKey: {
      widget: 'text',
      defaultText: 'default text'
    },
    $href: {
      widget: 'string',
    },
    $description: {
      widget: 'textarea',
      grid: { span: 24 },
    },
  };

  constructor(
    private modal: NzModalRef,
    private msgSrv: NzMessageService,
    public http: _HttpClient,
  ) { }

  ngOnInit(): void {
    console.log(this);
  }

  save(value: any) {
    if (!this.record.channelId) {
      alert("Channle id is not found");
    }
    if (this.record && this.record._id) {
      this.http.put(`/api/manage/stream/${this.record.channelId}/update/${this.record._id}`, value).subscribe(res => {
        this.msgSrv.success('Saved successfully');
        this.modal.close(true);
      });
    } else {
      this.http.post(`/api/manage/stream/${this.record.channelId}/add`, value).subscribe(res => {
        this.msgSrv.success('Saved successfully');
        this.modal.close(true);
      });
    }
  }

  close() {
    this.modal.destroy();
  }
}
