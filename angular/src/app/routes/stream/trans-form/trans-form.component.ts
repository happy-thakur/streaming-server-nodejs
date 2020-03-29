import { Component, OnInit, ViewChild } from '@angular/core';
import { NzModalRef, NzMessageService } from 'ng-zorro-antd';
import { _HttpClient } from '@delon/theme';
import { SFSchema, SFUISchema, SFSelectWidgetSchema } from '@delon/form';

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
      resolution: { type: 'string', title: 'Resolution', enum: [
        { label: '256x144', value: '256x144' },
        { label: '426x240', value: '426x240' },
        { label: '640x360', value: '640x360' },
        { label: '848x480', value: '848x480' },
        { label: '960x540', value: '960x540' },
        { label: '1280x720', value: '1280x720' },
        { label: '1920x1080', value: '1920x1080' },
      ],
      default: '256x144',
      // tslint:disable-next-line:no-object-literal-type-assertion
      ui: {
        widget: 'select',
      } as SFSelectWidgetSchema, },
      // width: { type: 'number', title: 'Width', minimum: 0 },
      // height: { type: 'number', title: 'Height', minimum: 0 },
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
    public http: _HttpClient,
  ) {}

  ngOnInit(): void {
  }

  save(value: any) {
    value.resolution = value.resolution || '';
    const temp = value.resolution.split("x");
    value.width = temp[0];
    value.height = temp[1];
    this.modal.close(value);
  }

  close() {
    this.modal.destroy();
  }
}
