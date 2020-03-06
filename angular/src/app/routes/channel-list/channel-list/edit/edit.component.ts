import { Component, OnInit, ViewChild } from '@angular/core';
import { NzModalRef, NzMessageService } from 'ng-zorro-antd';
import { _HttpClient } from '@delon/theme';
import { SFSchema, SFUISchema, SFTextareaWidgetSchema } from '@delon/form';

@Component({
  selector: 'app-channel-list-channel-list-edit',
  templateUrl: './edit.component.html',
})
export class ChannelListChannelListEditComponent implements OnInit {
  record: any = {};
  schema: SFSchema = {
    properties: {
      name: { type: 'string', title: 'Name', maxLength: 15 },
      status: {
        type: 'boolean',
        title: 'Active',
        default: true
      },
      description: {
        type: 'string',
        title: 'description',
        maxLength: 140,
        // tslint:disable-next-line:no-object-literal-type-assertion
        ui: {
          widget: 'textarea',
          autosize: { minRows: 2, maxRows: 6 },
        } as SFTextareaWidgetSchema,
      },
    },
    required: ['name'],
  };
  ui: SFUISchema = {
    '*': {
      spanLabelFixed: 100,
      grid: { span: 12 },
    },
    $name: {
      widget: 'text',
      defaultText: 'default text'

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
    console.log(this.record);
    // if (this.record._id)
    //   this.http.get(`/api/manage/channel/update/${this.record._id}`).subscribe(res => (this.i = res));
  }

  save(value: any) {
    if (this.record && this.record._id) {
      this.http.put(`/api/manage/channel/update/${this.record._id}`, value).subscribe(res => {
        this.msgSrv.success('Saved successfully');
        this.modal.close(true);
      });
    } else {
      this.http.post(`/api/manage/channel/add`, value).subscribe(res => {
        this.msgSrv.success('Saved successfully');
        this.modal.close(true);
      });
    }

  }

  close() {
    this.modal.destroy();
  }
}
