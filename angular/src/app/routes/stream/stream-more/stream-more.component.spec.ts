import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { StreamStreamMoreComponent } from './stream-more.component';

describe('StreamStreamMoreComponent', () => {
  let component: StreamStreamMoreComponent;
  let fixture: ComponentFixture<StreamStreamMoreComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StreamStreamMoreComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StreamStreamMoreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
