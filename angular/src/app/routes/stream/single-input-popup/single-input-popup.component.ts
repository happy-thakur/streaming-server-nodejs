import { Component, OnInit } from '@angular/core';
import { _HttpClient } from '@delon/theme';
import { SFSchema, SFUISchema } from '@delon/form';
import { NzMessageService, NzModalRef } from 'ng-zorro-antd';

@Component({
  selector: 'app-stream-single-input-popup',
  templateUrl: './single-input-popup.component.html',
})
export class StreamSingleInputPopupComponent implements OnInit {
  type = 'custom';
  preview = '';
  record: any = {};
  i: any;
  schema: SFSchema = {
    properties: {
      url: { type: 'string', title: 'Enter url/key - ' }
    },
    required: ['url'],
  };
  ui: SFUISchema = {
    '*': {
      spanLabelFixed: 100,
      grid: { span: 12 },
    },
    $url: {
      widget: 'textarea',
      grid: { span: 24 },
    },
  };

  YOUTUBE = 'rtmp://a.rtmp.youtube.com/live2/';
  FACEBOOK = 'rtmps://live-api-s.facebook.com:443/rtmp/';

  constructor(
    private modal: NzModalRef,
    private msgSrv: NzMessageService,
    public http: _HttpClient,
  ) { }

  ngOnInit(): void {
    if (this.i && this.i.url) {
      if (this.i.url.includes(this.YOUTUBE)) {
        this.type = 'youtube';
      } else if (this.i.url.includes(this.FACEBOOK)) {
        this.type = 'facebook';
      } else {
        this.type = 'custom';
      }
    }
  }

  save(value: any) {
    if (value.url) {
      if (this.type === 'youtube') {
        value.url = `${this.YOUTUBE}${value.url}`;
      } else if (this.type === 'facebook') {
        value.url = `${this.FACEBOOK}${value.url}`;
      }
    }
    this.modal.close(value);
  }

  close() {
    this.modal.destroy();
  }
}
