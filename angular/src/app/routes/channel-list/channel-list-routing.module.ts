import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ChannelListChannelListComponent } from './channel-list/channel-list.component';
import { ChannelListChannelListViewComponent } from './channel-list/view/view.component';

const routes: Routes = [

  { path: 'list', component: ChannelListChannelListComponent },
  { path: 'list/:channelId', component: ChannelListChannelListViewComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ChannelListRoutingModule { }
