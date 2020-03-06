import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { StreamSingleInputPopupComponent } from './single-input-popup.component';

describe('StreamSingleInputPopupComponent', () => {
  let component: StreamSingleInputPopupComponent;
  let fixture: ComponentFixture<StreamSingleInputPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StreamSingleInputPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StreamSingleInputPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
