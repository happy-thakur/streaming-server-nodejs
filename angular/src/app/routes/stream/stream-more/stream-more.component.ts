import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { _HttpClient, ModalHelper } from '@delon/theme';
import { StreamSingleInputPopupComponent } from '../single-input-popup/single-input-popup.component';
import Plyr from 'plyr';
import { ActivatedRoute } from '@angular/router';
import { environment } from '@env/environment';
import { HlsjsPlyrDriver } from '../../../../app/hlsjs-plyr-driver/hlsjs-plyr-driver';
import { NzMessageService, UploadFile } from 'ng-zorro-antd';
import { STComponent, STColumn } from '@delon/abc';
import { StreamShowIFrameComponent } from '../show-iframe/show-iframe.component';
import { StreamTransFormComponent } from '../trans-form/trans-form.component';

@Component({
  selector: 'app-stream-stream-more',
  templateUrl: './stream-more.component.html',
})
export class StreamStreamMoreComponent implements OnInit {

  params: any = {};
  environment: any = environment;
  plyr1: Plyr;
  streamUrl = '';
  transcodedUrl = '';
  nowTime = Date.now();
  plyr2: Plyr;
  marqueText = '';
  hlsIframe;
  pullUrl;
  options: Plyr.Options = {
    captions: { active: true, update: true, language: 'en' },
  };

  uploading = false;
  fileList: UploadFile[] = [];

  
  @ViewChild('st2', { static: false }) st2: STComponent;
  columns2: STColumn[] = [
    { title: 'Video bit rate', index: 'videoBit' },
    { title: 'Width', index: 'width' },
    { title: 'Height', index: 'height' },
    { title: 'Audio bit rate', index: 'audioBit' },
    {
      title: 'Action',
      buttons: [
        {
          text: 'edit', click: (item: any) => this.addTrans(item), iif: (item) => (!(this.streamData && this.streamData.isTranscoding)) },
        { text: 'Delete', click: (item: any) => this.deleteTrans(item), iif: (item) => (item && !item.isOriginal && !(this.streamData && this.streamData.isTranscoding)) },
      ]
    }
  ];
  
  transcodingList = [
    {
      width: 1920,
      height: 1080,
      videoBit: 5800,
      audioBit: 192,
      isOriginal: true
    }
  ];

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
  intervalIns: any;
  constructor(
    private http: _HttpClient,
    private modal: ModalHelper,
    private route: ActivatedRoute,
    private msg: NzMessageService,
    private cdr: ChangeDetectorRef,

  ) { }

  ngOnInit() {
    this.params = this.route.snapshot.params;
    this.getStream();

    // this.intervalIns = setInterval(() => {
    //   this.getStream();
    // }, 1000);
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

  getTransIndex(data) {
    this.streamData.transcodingConfig = this.streamData.transcodingConfig || [];
    return this.streamData.transcodingConfig.findIndex((ele: any) => (ele && data && ele.videoBit === data.videoBit && ele.audioBit === data.audioBit && ele.width === data.width && ele.height === data.height));
  }

  addTrans(data?: any) {
    const key = this.getTransIndex(data);
    this.loading = true;
    this.modal
      .createStatic(StreamTransFormComponent, { record: data })
      .subscribe((data2) => {
        this.loading = false;
        this.streamData.transcodingConfig = this.streamData.transcodingConfig || [];
        if (data2) {
          delete data2._values;
          if (key >= 0) {
            // tslint:disable-next-line:prefer-object-spread
            this.streamData.transcodingConfig[key].videoBit = data2.videoBit;
            this.streamData.transcodingConfig[key].width = data2.width;
            this.streamData.transcodingConfig[key].height = data2.height;
            this.streamData.transcodingConfig[key].audioBit = data2.audioBit;
          } else {
            this.streamData.transcodingConfig.push(data2);
          }
          this.updateStreamData({transcodingConfig: this.streamData.transcodingConfig});
          this.st2.reload();
        }
        // reload data
        this.loading = false;
      });
    // this.moveTo('./new');
  }

  deleteTrans(data) {
    const key = this.getTransIndex(data);
    if (key >= 0) {
      this.streamData.transcodingConfig.splice(key, 1);
      this.updateStreamData({transcodingConfig: this.streamData.transcodingConfig});
      this.st2.reload();
    }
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
          this.streamData.transcodingConfig = this.streamData.transcodingConfig || this.transcodingList;
          this.marqueText = this.streamData.marqueText || '';
          this.recordingURLs = this.recordingURLs.map((ele) => {
            const temp2 = {
              url: ele,
              iframe: `<iframe frameborder="0" style="width:640px; height:360px;" allowfullscreen  src="${environment.SERVER_URL}/player?url=${environment.SERVER_URL}${ele}&getURL=${environment.SERVER_URL}/api/open/stream/${this.streamData._id}/get-basic-info&timeInterval=300&streamId=${this.streamData._id}" type=""> </iframe>`
            };
            return temp2;
          });
          this.filteredURLs = this.recordingURLs;
          this.view = (this.streamData.pullStarted) ? 'pull' : 'publish';
          this.pullUrl = (this.streamData.pullUrl && this.streamData.pullUrl.url) || '';
          this.isRecording = (this.streamData.recordingInstance) ? true : false;
          if (this.streamData.streamKey) {
            this.sources[0].src = `${environment.SERVER_URL}/${this.streamData.channelName}/${this.streamData._id}/index.m3u8`
            // this.sources[0].src = 'http://94.23.26.113:3011/live4/5e7ae8e2899a8826169dc7a4/trans/index.m3u8';
            this.streamUrl = `${environment.SERVER_URL}/player?url=${environment.SERVER_URL}/${this.streamData.channelName}/${this.streamData._id}/index.m3u8&getURL=${environment.SERVER_URL}/api/open/stream/${this.streamData._id}/get-basic-info&timeInterval=300&streamId=${this.streamData._id}`;
            this.transcodedUrl = `${environment.SERVER_URL}/player?url=${environment.SERVER_URL}/${this.streamData.channelName}/${this.streamData._id}/trans/index.m3u8&getURL=${environment.SERVER_URL}/api/open/stream/${this.streamData._id}/get-basic-info&timeInterval=300&streamId=${this.streamData._id}`;
            this.hlsIframe = `<iframe frameborder="0" style="width:640px; height:360px;" allowfullscreen  src="${environment.SERVER_URL}/player?url=${environment.SERVER_URL}/${this.streamData.channelName}/${this.streamData._id}/index.m3u8&getURL=${environment.SERVER_URL}/api/open/stream/${this.streamData._id}/get-basic-info&timeInterval=300&streamId=${this.streamData._id}" type=""> </iframe>`
            this.transIframe = `<iframe frameborder="0" style="width:640px; height:360px;" allowfullscreen  src="${environment.SERVER_URL}/player?url=${environment.SERVER_URL}/${this.streamData.channelName}/${this.streamData._id}/trans/index.m3u8&getURL=${environment.SERVER_URL}/api/open/stream/${this.streamData._id}/get-basic-info&timeInterval=300&streamId=${this.streamData._id}" type=""> </iframe>`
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
    this.updateStreamData({ isStreaming: false });
  }

  updateStreamData(updatedData: any) {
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
        this.msg.success("Transcoding started");
      }, err => {
        console.error(err);
        this.msg.error(err);
      });
    } else {
      this.http.post(`/api/manage/stream/${this.streamData._id}/stop-transcoding`, this.streamData.transcodingConfig)
      .subscribe(() => {
        this.getStream();
        this.msg.success("Transcoding Stopped");
      }, err => {
        console.error(err);
        this.msg.error(err);
      });
    }
  }

  beforeUpload = (file: UploadFile): boolean => {
    this.fileList = this.fileList.concat(file);
    return false;
  };

  updateMarqueText() {
    this.updateStreamData({ marqueText: this.marqueText, background: this.streamData.background, color: this.streamData.color });
  }

  handleUpload(type: string): void {
    // /:streamId/upload-img
    const formData = new FormData();
    // tslint:disable-next-line:no-any
    this.fileList.forEach((file: any) => {
      formData.append('files[]', file);
    });
    this.uploading = true;
    this.nowTime = Date.now();
    
    this.http.put(`/api/manage/stream/${this.streamData._id}/upload-img/${type}`, formData)
      .subscribe((data) => {
          if (data && data.success) {
            this.uploading = false;
            this.fileList = [];
            this.msg.success('upload successfully.');
          } else {
            this.msg.error('upload failed.');
          }
        },
        () => {
          this.uploading = false;
          this.msg.error('upload failed.');
        }
      );
  }

  selectChanges($event) {
    this.updateStreamData({logoAlign: $event});
  }
}
