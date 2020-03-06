import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { StreamStreamComponent } from './stream/stream.component';
import { StreamStreamAddComponent } from './stream-add/stream-add.component';
import { StreamStreamMoreComponent } from './stream-more/stream-more.component';
import { StreamSingleInputPopupComponent } from './single-input-popup/single-input-popup.component';

const routes: Routes = [

  { path: 'stream', component: StreamStreamComponent, data: { title: 'dash board', titleI18n: 'dashboard' } },
  { path: 'stream/:streamId', component: StreamStreamMoreComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StreamRoutingModule { }
