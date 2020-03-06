import { NgModule } from '@angular/core';
import { SharedModule } from '@shared';
import { ChannelListRoutingModule } from './channel-list-routing.module';
import { ChannelListChannelListComponent } from './channel-list/channel-list.component';
import { ChannelListChannelListEditComponent } from './channel-list/edit/edit.component';
import { ChannelListChannelListViewComponent } from './channel-list/view/view.component';

const COMPONENTS = [
  ChannelListChannelListComponent];
const COMPONENTS_NOROUNT = [
  ChannelListChannelListEditComponent,
  ChannelListChannelListViewComponent];

@NgModule({
  imports: [
    SharedModule,
    ChannelListRoutingModule
  ],
  declarations: [
    ...COMPONENTS,
    ...COMPONENTS_NOROUNT
  ],
  entryComponents: COMPONENTS_NOROUNT
})
export class ChannelListModule { }
