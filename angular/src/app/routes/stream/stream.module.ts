import { NgModule } from '@angular/core';
import { SharedModule } from '@shared';
import { StreamRoutingModule } from './stream-routing.module';
import { StreamStreamComponent } from './stream/stream.component';
import { StreamStreamAddComponent } from './stream-add/stream-add.component';
import { StreamStreamMoreComponent } from './stream-more/stream-more.component';
import { StreamSingleInputPopupComponent } from './single-input-popup/single-input-popup.component';
import { PlyrModule } from 'ngx-plyr';
import { NzTabsModule, NzToolTipModule } from 'ng-zorro-antd';
import { StreamShowIFrameComponent } from './show-iframe/show-iframe.component';
import { StreamTransFormComponent } from './trans-form/trans-form.component';

const COMPONENTS = [
  StreamStreamComponent,
  StreamStreamMoreComponent
];
const COMPONENTS_NOROUNT = [
  StreamStreamAddComponent,
  StreamShowIFrameComponent,
  StreamSingleInputPopupComponent,
  StreamTransFormComponent];

@NgModule({
  imports: [
    SharedModule,
    StreamRoutingModule,
    PlyrModule,
    NzTabsModule,
    NzToolTipModule
  ],
  declarations: [
    ...COMPONENTS,
    ...COMPONENTS_NOROUNT
  ],
  entryComponents: COMPONENTS_NOROUNT
})
export class StreamModule { }
