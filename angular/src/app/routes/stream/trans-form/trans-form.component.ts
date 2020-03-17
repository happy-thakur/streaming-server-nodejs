import { Component, OnInit, ViewChild } from '@angular/core';
import { NzModalRef, NzMessageService } from 'ng-zorro-antd';
import { _HttpClient } from '@delon/theme';
import { SFSchema, SFUISchema } from '@delon/form';

@Component({
  selector: 'app-stream-trans-form',
  templateUrl: './trans-form.component.html',
})
export class StreamTransFormComponent implements OnInit {
  record: any = {};
  i: any;
  schema: SFSchema = {
    properties: {
      videoBit : { type: 'number', title: 'Video Bitrate', minimum: 0 },
      width: { type: 'number', title: 'Width', minimum: 0 },
      height: { type: 'number', title: 'Height', minimum: 0 },
      audioBit: { type: 'number', title: 'Audio bitrate', minimum: 0 }
    },
    required: ['videoBit', 'width', 'height', 'audioBit'],
  };
  ui: SFUISchema = {
    '*': {
      spanLabelFixed: 100,
      grid: { span: 12 },
    },
    $no: {
      widget: 'text'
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
  ) {}

  ngOnInit(): void {
  }

  save(value: any) {
    this.modal.close(value);
  }

  close() {
    this.modal.destroy();
  }
}
