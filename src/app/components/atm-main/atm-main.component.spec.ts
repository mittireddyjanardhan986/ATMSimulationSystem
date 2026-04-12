import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AtmMainComponent } from './atm-main.component';

describe('AtmMainComponent', () => {
  let component: AtmMainComponent;
  let fixture: ComponentFixture<AtmMainComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AtmMainComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AtmMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});