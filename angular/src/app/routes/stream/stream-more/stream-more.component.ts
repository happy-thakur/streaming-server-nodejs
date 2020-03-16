import { Component, OnInit, ViewChild } from '@angular/core';
import { _HttpClient, ModalHelper } from '@delon/theme';
import { StreamSingleInputPopupComponent } from '../single-input-popup/single-input-popup.component';
import { PlyrComponent } from 'ngx-plyr';
import Plyr from 'plyr';
import { ActivatedRoute } from '@angular/router';
import { environment } from '@env/environment';
import { HlsjsPlyrDriver } from '../../../../app/hlsjs-plyr-driver/hlsjs-plyr-driver';
import { NzMessageService } from 'ng-zorro-antd';
import { STComponent, STColumn } from '@delon/abc';
import { StreamStreamAddComponent } from '../stream-add/stream-add.component';
import { StreamShowIFrameComponent } from '../show-iframe/show-iframe.component';
import { SFSchema, SFCheckboxWidgetSchema } from '@delon/form';

@Component({
  selector: 'app-stream-stream-more',
  templateUrl: './stream-more.component.html',
})
export class StreamStreamMoreComponent implements OnInit {

  params: any = {};
  environment: any = environment;
  plyr1: Plyr;
  plyr2: Plyr;
  hlsIframe;
  pullUrl;
  options: Plyr.Options = {
    captions: { active: true, update: true, language: 'en' },
  };
  
  transcodingList = [
    {
      frame: "240p30",
      width: 426,
      height: 240
    },
    {
      frame: "360p30",
      width: 640,
      height: 360
    },
    {
      frame: "480p30",
      width: 855,
      height: 480
    },
    {
      frame: "720p30",
      width: 1280,
      height: 720
    },
    {
      frame: "720p60",
      width: 1280,
      height: 720
    },
    {
      frame: "1080p30",
      width: 1920,
      height: 1080
    },
    {
      frame: "1080p60",
      width: 1920,
      height: 1080
    },
  ]

  @ViewChild('st', { static: false }) st: STComponent;
  columns: STColumn[] = [
    { title: 'Url', index: 'recordingInstance', render: 'custom', },
    {
      title: 'Action',
      buttons: [
        {
          text: 'Iframe', type: 'modal',
          modal: {
            component: StreamShowIFrameComponent,
          },
          // click: (record) => this.getData()
        },
        { text: 'Delete', click: (item: any) => this.deleteRecording(item) },
      ]
    }
  ];
  loading: boolean;

  // poster = 'https://bitdash-a.akamaihd.net/content/sintel/poster.png';
  poster = './assets/img/header.jpg';

  sources: Plyr.Source[] = [{
    type: 'video',
    src: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
  }];

  view = 'publish';
  pullStarted = false;

  hlsjsDriver1 = new HlsjsPlyrDriver(true);

  hlsjsDriver2 = new HlsjsPlyrDriver(false);

  streamData: any;
  pushURLs = [];
  isRecording: boolean;
  recordingURLs: any;
  filteredURLs: any = [];
  searchText: any;
  transIframe: string;
  constructor(
    private http: _HttpClient,
    private modal: ModalHelper,
    private route: ActivatedRoute,
    private msg: NzMessageService,

  ) { }

  ngOnInit() {
    this.params = this.route.snapshot.params;
    console.log(this.params);
    this.getStream();
  }

  add(key?: any) {
    this.modal
      .createStatic(StreamSingleInputPopupComponent, { i: { id: 0 }, key })
      .subscribe((data) => {
        if (data) {
          if (key === 'push') {
            this.relayUrl(data.url, key);
          } else if (key === 'pull') {
            this.relayUrl(data.url, key);
          }
        }
        // reload data
      });
    // this.moveTo('./new');
  }

  languageChanged(driver: HlsjsPlyrDriver, plyr: Plyr) {
    setTimeout(() => driver.hls.subtitleTrack = plyr.currentTrack, 50);
  }

  played() {
    this.hlsjsDriver2.load(this.sources[0].src);
  }

  getStream() {
    if (this.params && this.params.streamId) {
      this.http.get(`/api/manage/stream/${this.params.streamId}`)
        .subscribe((data) => {
          this.streamData = (data && data.data) || {};
          this.pushURLs = this.streamData.pushUrls || [];
          this.recordingURLs = this.streamData.recordingUrls || [];
          this.recordingURLs = this.recordingURLs.map((ele) => {
            this.streamData.transcodingConfig = this.streamData.transcodingConfig || this.transcodingList;
            const temp2 = {
              url: ele,
              iframe: `<iframe frameborder="0" style="width:640px; height:360px;" allowfullscreen  src="${environment.SERVER_URL}/player?url=${environment.SERVER_URL}${ele}&type=application/mp4" type=""> </iframe>`
            };
            return temp2;
          });
          this.filteredURLs = this.recordingURLs;
          this.view = (this.streamData.pullStarted) ? 'pull' : 'publish';
          this.pullUrl = (this.streamData.pullUrl && this.streamData.pullUrl.url) || '';
          this.isRecording = (this.streamData.recordingInstance) ? true : false;
          if (this.streamData.streamKey) {
            this.sources[0].src = `${environment.SERVER_URL}/${this.streamData.channelName}/${this.streamData._id}/index.m3u8`
            this.hlsIframe = `<iframe frameborder="0" style="width:640px; height:360px;" allowfullscreen  src="${environment.SERVER_URL}/player?url=${environment.SERVER_URL}/${this.streamData.channelName}/${this.streamData._id}/index.m3u8&type=application/x-mpegURL" type=""> </iframe>`
            this.transIframe = `<iframe frameborder="0" style="width:640px; height:360px;" allowfullscreen  src="${environment.SERVER_URL}/player?url=${environment.SERVER_URL}/${this.streamData.channelName}/${this.streamData._id}/trans/index.m3u8&type=application/x-mpegURL" type=""> </iframe>`
          }
        }, err => {
          console.error(err);
        });
    }
  }
  copyInputMessage(inputElement) {
    inputElement.select();
    document.execCommand('copy');
    inputElement.setSelectionRange(0, 0);
  }

  relayUrl(url: string, type: "push" | "pull") {
    this.http.post(`/api/relay/${type}`, {
      url,
      app: this.streamData.channelName,
      name: this.streamData.streamKey
    }).subscribe((data) => {
      this.getStream();
      this.msg.success(`${type} success`);
    });
  }

  deleteRelayUrl(url: any, type: "push" | "pull") {
    const tt = window.confirm("Are you sure you want to delete?");
    if (tt) {
      this.http.post(`/api/manage/stream/relay/delete/${type}`, {
        url: (url && url.url),
        app: this.streamData.channelName,
        name: this.streamData.streamKey
      }).subscribe((data) => {
        this.getStream();
        this.msg.success(`Deleted success`);
      });
    }
  }

  startRecording() {
    const folderName = window.prompt('Enter the folder name to keep recording', 'default');
    this.http.put(`/api/manage/stream/${this.streamData.channelId}/update/${this.streamData._id}`, { folderName })
      .subscribe(() => {
        this.isRecording = true;
        this.http.get(`/api/manage/stream/${this.streamData._id}/start-record`)
          .subscribe((data) => {
            if (data.success) {
              this.msg.success('Recording started');
              this.isRecording = true;
              this.getStream();
            } else {
              this.isRecording = false;
              this.msg.error(data.msg);
            }
          }, err => {
            this.msg.error(err);
            this.isRecording = false;
          });
      }, err => {
        this.msg.error(err);
      })
  }

  stopRecording() {
    this.http.get(`/api/manage/stream/${this.streamData._id}/stop-record`)
      .subscribe((data) => {
        if (data.success) {
          this.msg.success('Recording Stopped');
          this.isRecording = false;
          this.getStream();
        } else {
          this.msg.error(data.msg);
        }
      }, err => {
        this.msg.error(err);
        this.isRecording = true;
      });
  }

  togglePull() {
    this.streamData.pullStarted = !this.streamData.pullStarted;
    if (this.streamData.pullStarted) {
      this.relayUrl(this.pullUrl, 'pull');
    } else {
      this.deleteRelayUrl(this.streamData.pullUrl, 'pull');
    }
  }

  deletePushUrl(item) {
    console.log(item);
    this.deleteRelayUrl(item, 'push');
  }

  stopStreaming() {
    this.updateStreamDate({ isStreaming: false });
  }

  updateStreamDate(updatedData: any) {
    this.http.put(`/api/manage/stream/${this.streamData.channelId}/update/${this.streamData._id}`, updatedData)
      .subscribe((data) => {
        this.getStream();
        this.msg.success("Updated success");
      }, err => {
        this.msg.error(err);
      })
  }

  filterRecording() {
    this.filteredURLs = this.recordingURLs;
    if (this.searchText) {
      this.filteredURLs = this.recordingURLs.filter((ele) => (ele && ele.url && ele.url.toLowerCase().includes(this.searchText.toLowerCase())));
    }
  }

  deleteRecording(item: any) {
    this.http.post(`/api/manage/stream/${this.streamData._id}/delete-record`, { url: item.url })
      .subscribe((data) => {
        this.msg.success("Recording deleted");
        this.getStream();
      }, err => {
        console.log(err);
        this.msg.error(err);
      });
  }

  startTranscoding() {
    if (this.streamData && !this.streamData.isTranscoding) {
      this.http.post(`/api/manage/stream/${this.streamData._id}/create-transcoding`, this.streamData.transcodingConfig)
      .subscribe(() => {
        this.getStream();
      }, err => {
        console.error(err);
        this.msg.error(err);
      });
    } else {
      this.http.post(`/api/manage/stream/${this.streamData._id}/stop-transcoding`, this.streamData.transcodingConfig)
      .subscribe(() => {
        this.getStream();
      }, err => {
        console.error(err);
        this.msg.error(err);
      });
    }
  }
}
